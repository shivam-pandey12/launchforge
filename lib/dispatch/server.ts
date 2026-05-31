import { FieldValue, type DocumentData, type Firestore } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getDefaultEntitlements } from "@/lib/billing/plans";
import type { PlanId } from "@/lib/billing/types";
import { getCurrentMonthKey } from "@/lib/billing/month";
import { defaultDispatchStyleKey, dispatchStyleKeys, isDispatchStyleKey } from "@/lib/dispatch/styles";
import { cleanSlug, generateDispatchSlug, validatePublicSlug } from "@/lib/dispatch/slugs";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { canPlanUseTemplate } from "@/lib/templates/access";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import type { DispatchPostFormValues, DispatchStatus, DispatchUpdateType, PublicSettingsFormValues } from "@/lib/dispatch/types";

export type DispatchErrorCode =
  | "AUTH_REQUIRED"
  | "INVALID_TOKEN"
  | "ADMIN_NOT_CONFIGURED"
  | "PROJECT_NOT_FOUND"
  | "PROJECT_ACCESS_DENIED"
  | "VALIDATION_FAILED"
  | "SLUG_TAKEN"
  | "PLAN_LIMIT_REACHED"
  | "PREMIUM_STYLE_LOCKED"
  | "DISPATCH_FAILED";

export class DispatchApiError extends Error {
  code: DispatchErrorCode;
  status: number;

  constructor(code: DispatchErrorCode, message: string, status = 400) {
    super(message);
    this.name = "DispatchApiError";
    this.code = code;
    this.status = status;
  }
}

const reservedPublicSlugs = new Set(["admin", "dashboard", "api", "login", "signup", "pricing", "contact", "launch", "legal"]);
const dispatchStatuses = new Set(["Draft", "Published", "Archived"]);
const dispatchUpdateTypes = new Set(["Launch", "New Feature", "Improvement", "Bug Fix", "Maintenance", "Coming Soon", "Milestone", "Version Release", "Pricing Update", "Announcement"]);

function safeString(value: unknown, max = 2000) {
  return String(value || "").trim().slice(0, max);
}

function safeBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function safeNumber(value: unknown) {
  const next = Number(value || 0);
  return Number.isFinite(next) ? next : 0;
}

function safeTags(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => cleanSlug(String(item)).slice(0, 40)).filter(Boolean))].slice(0, 12);
}

function getTimestampMs(value: unknown) {
  if (value && typeof value === "object" && "toMillis" in value) {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (value && typeof value === "object" && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  return 0;
}

function getEffectiveServerPlan(userData: DocumentData | undefined): PlanId {
  const plan = userData?.plan === "pro" || userData?.plan === "studio" ? userData.plan as PlanId : "free";
  if (plan === "free") return "free";
  if (userData?.planStatus !== "active") return "free";
  const expiresAt = getTimestampMs(userData?.planExpiresAt);
  return expiresAt && expiresAt < Date.now() ? "free" : plan;
}

function publicMetricsPayload(data?: DocumentData | null) {
  return {
    viewCount: safeNumber(data?.viewCount),
    updatesViewCount: safeNumber(data?.updatesViewCount),
    ctaClickCount: safeNumber(data?.ctaClickCount),
    shareCount: safeNumber(data?.shareCount)
  };
}

function publicModerationPayload(data?: DocumentData | null) {
  return {
    moderationStatus: safeString(data?.moderationStatus || "Active", 40) || "Active",
    disabledByAdmin: safeBoolean(data?.disabledByAdmin),
    disabledReason: safeString(data?.disabledReason, 500),
    disabledAt: data?.disabledAt || null,
    reviewedAt: data?.reviewedAt || null,
    reviewedBy: safeString(data?.reviewedBy, 160)
  };
}

function publicPostMetricsPayload(data?: DocumentData | null) {
  return {
    viewCount: safeNumber(data?.viewCount),
    shareCount: safeNumber(data?.shareCount)
  };
}

export function dispatchJsonError(error: unknown) {
  if (error instanceof DispatchApiError) {
    return NextResponse.json({ ok: false, errorCode: error.code, errorMessage: error.message }, { status: error.status });
  }

  if (error instanceof Error && error.message === "AUTH_REQUIRED") {
    return NextResponse.json({ ok: false, errorCode: "AUTH_REQUIRED", errorMessage: "Please sign in before using Dispatch." }, { status: 401 });
  }

  const message = error instanceof Error ? error.message : "Dispatch action failed.";
  const adminMissing = message.includes("Firebase Admin is not configured");
  return NextResponse.json(
    {
      ok: false,
      errorCode: adminMissing ? "ADMIN_NOT_CONFIGURED" : "DISPATCH_FAILED",
      errorMessage: adminMissing ? "Dispatch server is not configured correctly. Check Firebase Admin environment variables." : message
    },
    { status: adminMissing ? 500 : 400 }
  );
}

async function requireProjectOwner(request: Request, projectId: string) {
  const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
  const db = getAdminDb();
  const [projectSnapshot, userSnapshot] = await Promise.all([
    db.collection("projects").doc(projectId).get(),
    db.collection("users").doc(token.uid).get()
  ]);

  if (!projectSnapshot.exists) {
    throw new DispatchApiError("PROJECT_NOT_FOUND", "This project could not be found.", 404);
  }

  const project = projectSnapshot.data() || {};
  const userData = userSnapshot.data() || {};
  if (project.ownerId !== token.uid) {
    throw new DispatchApiError("PROJECT_ACCESS_DENIED", "You can only manage Dispatch for your own projects.", 403);
  }

  return {
    db,
    uid: token.uid,
    projectId,
    project,
    userData,
    projectRef: projectSnapshot.ref
  };
}

async function requireProjectOwnerOrAdmin(request: Request, projectId: string) {
  const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
  const db = getAdminDb();
  const [projectSnapshot, userSnapshot] = await Promise.all([
    db.collection("projects").doc(projectId).get(),
    db.collection("users").doc(token.uid).get()
  ]);

  if (!projectSnapshot.exists) {
    throw new DispatchApiError("PROJECT_NOT_FOUND", "This project could not be found.", 404);
  }

  const project = projectSnapshot.data() || {};
  const userData = userSnapshot.data() || {};
  const role = userData.role === "owner" || userData.role === "admin" ? userData.role : "user";
  if (project.ownerId !== token.uid && role === "user") {
    throw new DispatchApiError("PROJECT_ACCESS_DENIED", "You can only repair your own Dispatch pages.", 403);
  }

  return { db, uid: token.uid, projectId, project, userData, projectRef: projectSnapshot.ref, role };
}

function normalizeSettings(input: unknown, projectId: string, ownerId: string): PublicSettingsFormValues {
  const data = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const publicSlug = cleanSlug(safeString(data.publicSlug, 80));
  const slugError = validatePublicSlug(publicSlug);
  if (slugError || reservedPublicSlugs.has(publicSlug)) {
    throw new DispatchApiError("VALIDATION_FAILED", reservedPublicSlugs.has(publicSlug) ? "That public slug is reserved." : slugError || "Invalid public slug.");
  }

  const dispatchStyleKey = isDispatchStyleKey(data.dispatchStyleKey) ? data.dispatchStyleKey : defaultDispatchStyleKey;
  const publicTitle = safeString(data.publicTitle, 160);
  if (!publicTitle) throw new DispatchApiError("VALIDATION_FAILED", "Add a public page title.");

  return {
    projectId,
    ownerId,
    publicSlug,
    isPublic: safeBoolean(data.isPublic),
    publicTitle,
    publicTagline: safeString(data.publicTagline, 220),
    publicDescription: safeString(data.publicDescription, 2000),
    publicCta: safeString(data.publicCta, 80) || "Visit project",
    publicUrl: safeString(data.publicUrl, 500),
    dispatchStyleKey,
    showBranding: safeBoolean(data.showBranding, true),
    showTimeline: safeBoolean(data.showTimeline, true),
    showSocialLinks: safeBoolean(data.showSocialLinks, true),
    showLaunchScore: safeBoolean(data.showLaunchScore, true),
    showReportsBadge: safeBoolean(data.showReportsBadge, true),
    seoTitle: safeString(data.seoTitle, 180),
    seoDescription: safeString(data.seoDescription, 300),
    ogImageUrl: safeString(data.ogImageUrl, 500)
  };
}

function normalizePost(input: unknown, projectId: string, ownerId: string, fallbackTitle: string): DispatchPostFormValues {
  const data = typeof input === "object" && input !== null ? input as Record<string, unknown> : {};
  const title = safeString(data.title, 180) || fallbackTitle;
  const slug = cleanSlug(safeString(data.slug, 80) || generateDispatchSlug(title));
  const slugError = validatePublicSlug(slug);
  if (slugError) throw new DispatchApiError("VALIDATION_FAILED", slugError);

  const status = dispatchStatuses.has(String(data.status)) ? String(data.status) as DispatchStatus : "Draft";
  const updateType = dispatchUpdateTypes.has(String(data.updateType)) ? String(data.updateType) as DispatchUpdateType : "Announcement";

  return {
    projectId,
    ownerId,
    postId: safeString(data.postId || data.id, 160),
    title,
    slug,
    summary: safeString(data.summary, 400),
    content: safeString(data.content, 12000),
    updateType,
    status,
    version: safeString(data.version, 80),
    tags: safeTags(data.tags),
    coverImageUrl: safeString(data.coverImageUrl, 500),
    linkedCaptionId: safeString(data.linkedCaptionId, 160),
    linkedDesignId: safeString(data.linkedDesignId, 160),
    featured: safeBoolean(data.featured),
    pinned: safeBoolean(data.pinned)
  };
}

function assertStyleAccess(settings: PublicSettingsFormValues, userData: DocumentData | undefined) {
  const metadata = getTemplateMetadata(settings.dispatchStyleKey, "dispatch-page") || legacyTemplateMetadata(settings.dispatchStyleKey, "dispatch-page");
  const plan = getEffectiveServerPlan(userData);
  if (!canPlanUseTemplate(plan, metadata.planRequired)) {
    throw new DispatchApiError("PREMIUM_STYLE_LOCKED", `${metadata.title} requires ${metadata.planRequired === "studio" ? "Studio" : "Pro"}.`, 403);
  }
}

function assertBrandingAccess(settings: PublicSettingsFormValues, userData: DocumentData | undefined) {
  const entitlements = getDefaultEntitlements(getEffectiveServerPlan(userData));
  if (!settings.showBranding && !entitlements.removeBranding) {
    throw new DispatchApiError("PLAN_LIMIT_REACHED", "Upgrade to remove LaunchForge branding from public pages.", 403);
  }
}

async function assertPublicPageLimit(db: Firestore, uid: string, existingPublic: boolean, nextPublic: boolean, userData: DocumentData | undefined) {
  if (existingPublic || !nextPublic) return;
  const entitlements = getDefaultEntitlements(getEffectiveServerPlan(userData));
  if (entitlements.maxPublicPages < 0) return;
  const monthKey = getCurrentMonthKey();
  const usageRef = db.collection("users").doc(uid).collection("usage").doc(monthKey);
  const usageSnapshot = await usageRef.get();
  const used = safeNumber(usageSnapshot.data()?.publicPagesEnabled);
  if (used >= entitlements.maxPublicPages) {
    throw new DispatchApiError("PLAN_LIMIT_REACHED", "Public Dispatch page limit reached. Upgrade to publish more pages.", 403);
  }
}

async function getBrandProfile(db: Firestore, projectId: string) {
  const snapshot = await db.collection("projects").doc(projectId).collection("brandVault").doc("profile").get();
  return snapshot.exists ? snapshot.data() || {} : {};
}

function buildPublicPagePayload(projectId: string, project: DocumentData, settings: PublicSettingsFormValues, brandProfile: DocumentData, existingMirror?: DocumentData | null) {
  const colors = typeof brandProfile.brandColors === "object" && brandProfile.brandColors !== null
    ? brandProfile.brandColors as Record<string, unknown>
    : brandProfile;
  return {
    projectId,
    ownerId: project.ownerId,
    publicSlug: settings.publicSlug,
    isPublic: settings.isPublic,
    projectName: safeString(project.projectName, 180),
    projectType: safeString(project.projectType, 80),
    publicTitle: settings.publicTitle,
    publicTagline: settings.publicTagline,
    publicDescription: settings.publicDescription,
    publicCta: settings.publicCta,
    publicUrl: settings.publicUrl,
    dispatchStyleKey: dispatchStyleKeys.includes(settings.dispatchStyleKey) ? settings.dispatchStyleKey : defaultDispatchStyleKey,
    showBranding: settings.showBranding,
    showTimeline: settings.showTimeline,
    showSocialLinks: settings.showSocialLinks,
    showLaunchScore: settings.showLaunchScore,
    showReportsBadge: settings.showReportsBadge,
    seoTitle: settings.seoTitle,
    seoDescription: settings.seoDescription,
    ogImageUrl: settings.ogImageUrl,
    logoUrl: safeString(brandProfile.logoUrl, 500),
    brandColors: {
      primaryColor: safeString(colors.primaryColor || "#11100D", 20),
      secondaryColor: safeString(colors.secondaryColor || "#F7F1E6", 20),
      accentColor: safeString(colors.accentColor || "#D6B76A", 20),
      backgroundColor: safeString(colors.backgroundColor || "#FFF8EC", 20),
      textColor: safeString(colors.textColor || "#111111", 20)
    },
    socialLinks: typeof brandProfile.socialLinks === "object" && brandProfile.socialLinks !== null ? brandProfile.socialLinks : {},
    launchReadinessScore: safeNumber(project.launchReadinessScore),
    ...publicMetricsPayload(existingMirror),
    ...publicModerationPayload(existingMirror),
    updatedAt: FieldValue.serverTimestamp()
  };
}

function buildPublicPostPayload(projectId: string, project: DocumentData, postId: string, post: DocumentData, existingMirror?: DocumentData | null) {
  return {
    projectId,
    ownerId: project.ownerId,
    postId,
    slug: safeString(post.slug, 80),
    title: safeString(post.title, 180),
    summary: safeString(post.summary, 400),
    content: safeString(post.content, 12000),
    updateType: safeString(post.updateType || "Announcement", 80),
    version: safeString(post.version, 80),
    tags: safeTags(post.tags),
    coverImageUrl: safeString(post.coverImageUrl, 500),
    featured: safeBoolean(post.featured),
    pinned: safeBoolean(post.pinned),
    publishedAt: post.publishedAt || FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    ...publicPostMetricsPayload(existingMirror)
  };
}

async function uniquePostSlug(db: Firestore, projectId: string, desiredSlug: string, currentPostId = "") {
  let candidate = desiredSlug;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const snapshot = await db.collection("projects").doc(projectId).collection("dispatchPosts").where("slug", "==", candidate).limit(5).get();
    const collision = snapshot.docs.find((doc) => doc.id !== currentPostId);
    if (!collision) return candidate;
    candidate = `${desiredSlug}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${desiredSlug}-${Date.now().toString(36)}`;
}

async function writeUsagePublicPageEnabled(db: Firestore, uid: string) {
  const monthKey = getCurrentMonthKey();
  const usageRef = db.collection("users").doc(uid).collection("usage").doc(monthKey);
  await usageRef.set(
    {
      userId: uid,
      monthKey,
      publicPagesEnabled: FieldValue.increment(1),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

export async function saveDispatchSettingsFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const context = await requireProjectOwner(request, projectId);
  const settings = normalizeSettings(body.settings, projectId, context.uid);
  assertStyleAccess(settings, context.userData);
  assertBrandingAccess(settings, context.userData);

  const settingsRef = context.projectRef.collection("publicSettings").doc("profile");
  const brandProfile = await getBrandProfile(context.db, projectId);
  let previousSlug = "";
  let newlyEnabled = false;

  await context.db.runTransaction(async (transaction) => {
    const [existingSettings, existingPublic] = await Promise.all([
      transaction.get(settingsRef),
      transaction.get(context.db.collection("publicLaunchPages").doc(settings.publicSlug))
    ]);
    const existingSettingsData = existingSettings.exists ? existingSettings.data() || {} : {};
    const existingPublicData = existingPublic.exists ? existingPublic.data() || {} : null;
    previousSlug = safeString(existingSettingsData.publicSlug, 80);

    if (existingPublic.exists && existingPublicData?.ownerId !== context.uid && existingPublicData?.projectId !== projectId) {
      throw new DispatchApiError("SLUG_TAKEN", "That public slug is already in use. Try another slug.", 409);
    }

    await assertPublicPageLimit(context.db, context.uid, safeBoolean(existingSettingsData.isPublic), settings.isPublic, context.userData);
    newlyEnabled = settings.isPublic && !safeBoolean(existingSettingsData.isPublic);

    transaction.set(
      settingsRef,
      {
        ...settings,
        createdAt: existingSettings.exists ? existingSettingsData.createdAt || FieldValue.serverTimestamp() : FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    const publicRef = context.db.collection("publicLaunchPages").doc(settings.publicSlug);
    transaction.set(
      publicRef,
      {
        ...buildPublicPagePayload(projectId, context.project, settings, brandProfile, existingPublicData),
        createdAt: existingPublic.exists ? existingPublicData?.createdAt || FieldValue.serverTimestamp() : FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    if (previousSlug && previousSlug !== settings.publicSlug) {
      transaction.set(
        context.db.collection("publicLaunchPages").doc(previousSlug),
        {
          isPublic: false,
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }
  });

  if (newlyEnabled) await writeUsagePublicPageEnabled(context.db, context.uid);
  if (previousSlug && previousSlug !== settings.publicSlug) await removePublicPosts(context.db, previousSlug);
  const repairedCounts = await repairPublicMirror(context.db, projectId, context.project);

  return { publicSlug: settings.publicSlug, repairedCounts };
}

export async function saveDispatchPostFromRequest(request: Request, body: Record<string, unknown>, forcedStatus?: DispatchStatus) {
  const projectId = safeString(body.projectId, 160);
  const context = await requireProjectOwner(request, projectId);
  const post = normalizePost(body.post, projectId, context.uid, `${safeString(context.project.projectName, 120) || "Project"} update`);
  if (forcedStatus) post.status = forcedStatus;
  const postRef = post.postId ? context.projectRef.collection("dispatchPosts").doc(post.postId) : context.projectRef.collection("dispatchPosts").doc();
  const existing = await postRef.get();
  const slug = await uniquePostSlug(context.db, projectId, post.slug, postRef.id);

  await postRef.set(
    {
      id: postRef.id,
      projectId,
      ownerId: context.uid,
      title: post.title,
      slug,
      summary: post.summary,
      content: post.content,
      updateType: post.updateType,
      status: post.status,
      version: post.version,
      tags: post.tags,
      coverImageUrl: post.coverImageUrl,
      linkedCaptionId: post.linkedCaptionId,
      linkedDesignId: post.linkedDesignId,
      featured: post.featured,
      pinned: post.pinned,
      publishedAt: post.status === "Published" ? existing.data()?.publishedAt || FieldValue.serverTimestamp() : existing.data()?.publishedAt || null,
      archivedAt: post.status === "Archived" ? FieldValue.serverTimestamp() : null,
      viewCount: safeNumber(existing.data()?.viewCount),
      shareCount: safeNumber(existing.data()?.shareCount),
      createdAt: existing.exists ? existing.data()?.createdAt || FieldValue.serverTimestamp() : FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  if (post.status === "Published") await repairPublicMirror(context.db, projectId, context.project);
  return { postId: postRef.id, slug };
}

export async function publishDispatchPostFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const context = await requireProjectOwner(request, projectId);
  let postId = safeString(body.postId, 160);
  let slug = "";
  if (!postId && body.post) {
    const saved = await saveDispatchPostFromRequest(request, { projectId, post: { ...(body.post as Record<string, unknown>), status: "Published" } }, "Published");
    postId = saved.postId;
    slug = saved.slug;
  } else {
    const postRef = context.projectRef.collection("dispatchPosts").doc(postId);
    const postSnapshot = await postRef.get();
    if (!postSnapshot.exists) throw new DispatchApiError("VALIDATION_FAILED", "Dispatch post not found.", 404);
    slug = safeString(postSnapshot.data()?.slug, 80);
    await postRef.set(
      {
        status: "Published",
        publishedAt: postSnapshot.data()?.publishedAt || FieldValue.serverTimestamp(),
        archivedAt: null,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  }

  const repairedCounts = await repairPublicMirror(context.db, projectId, context.project);
  return { postId, slug, repairedCounts };
}

export async function unpublishDispatchPostFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const postId = safeString(body.postId, 160);
  const context = await requireProjectOwner(request, projectId);
  const postRef = context.projectRef.collection("dispatchPosts").doc(postId);
  const postSnapshot = await postRef.get();
  if (!postSnapshot.exists) throw new DispatchApiError("VALIDATION_FAILED", "Dispatch post not found.", 404);
  await postRef.set({ status: "Draft", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  const repairedCounts = await repairPublicMirror(context.db, projectId, context.project);
  return { postId, repairedCounts };
}

export async function archiveDispatchPostFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const postId = safeString(body.postId, 160);
  const context = await requireProjectOwner(request, projectId);
  const postRef = context.projectRef.collection("dispatchPosts").doc(postId);
  const postSnapshot = await postRef.get();
  if (!postSnapshot.exists) throw new DispatchApiError("VALIDATION_FAILED", "Dispatch post not found.", 404);
  await postRef.set({ status: "Archived", archivedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  const repairedCounts = await repairPublicMirror(context.db, projectId, context.project);
  return { postId, repairedCounts };
}

export async function duplicateDispatchPostFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const postId = safeString(body.postId, 160);
  const context = await requireProjectOwner(request, projectId);
  const postSnapshot = await context.projectRef.collection("dispatchPosts").doc(postId).get();
  if (!postSnapshot.exists) throw new DispatchApiError("VALIDATION_FAILED", "Dispatch post not found.", 404);
  const source = postSnapshot.data() || {};
  const title = `${safeString(source.title, 160)} Copy`;
  const slug = await uniquePostSlug(context.db, projectId, generateDispatchSlug(title), "");
  const nextRef = context.projectRef.collection("dispatchPosts").doc();
  await nextRef.set({
    ...source,
    id: nextRef.id,
    projectId,
    ownerId: context.uid,
    title,
    slug,
    status: "Draft",
    publishedAt: null,
    archivedAt: null,
    viewCount: 0,
    shareCount: 0,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  return { postId: nextRef.id, slug };
}

async function removePublicPosts(db: Firestore, publicSlug: string) {
  const snapshot = await db.collection("publicLaunchPages").doc(publicSlug).collection("posts").get();
  let removed = 0;
  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
    removed += 1;
  });
  if (removed) await batch.commit();
  return removed;
}

export async function repairPublicMirror(db: Firestore, projectId: string, project: DocumentData) {
  const settingsSnapshot = await db.collection("projects").doc(projectId).collection("publicSettings").doc("profile").get();
  if (!settingsSnapshot.exists) {
    return { pageRepaired: false, postsSynced: 0, postsRemoved: 0 };
  }

  const settings = normalizeSettings(settingsSnapshot.data(), projectId, safeString(project.ownerId, 160));
  const brandProfile = await getBrandProfile(db, projectId);
  const publicRef = db.collection("publicLaunchPages").doc(settings.publicSlug);
  const publicSnapshot = await publicRef.get();

  await publicRef.set(
    {
      ...buildPublicPagePayload(projectId, project, settings, brandProfile, publicSnapshot.exists ? publicSnapshot.data() : null),
      createdAt: publicSnapshot.exists ? publicSnapshot.data()?.createdAt || FieldValue.serverTimestamp() : FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  const privatePosts = await db.collection("projects").doc(projectId).collection("dispatchPosts").get();
  const published = privatePosts.docs.filter((doc) => doc.data().status === "Published");
  const publicPosts = await publicRef.collection("posts").get();
  const publishedSlugs = new Set(published.map((doc) => safeString(doc.data().slug, 80)));
  let postsSynced = 0;
  let postsRemoved = 0;

  const batch = db.batch();
  for (const postSnapshot of published) {
    const post = postSnapshot.data();
    const publicPostRef = publicRef.collection("posts").doc(safeString(post.slug, 80));
    const publicPostSnapshot = await publicPostRef.get();
    if (settings.isPublic) {
      batch.set(
        publicPostRef,
        buildPublicPostPayload(projectId, project, postSnapshot.id, post, publicPostSnapshot.exists ? publicPostSnapshot.data() : null),
        { merge: true }
      );
      postsSynced += 1;
    }
  }

  publicPosts.docs.forEach((doc) => {
    if (!settings.isPublic || !publishedSlugs.has(doc.id)) {
      batch.delete(doc.ref);
      postsRemoved += 1;
    }
  });

  if (postsSynced || postsRemoved) await batch.commit();
  return { pageRepaired: true, postsSynced, postsRemoved };
}

export async function repairPublicMirrorFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const context = await requireProjectOwnerOrAdmin(request, projectId);
  return repairPublicMirror(context.db, projectId, context.project);
}

export async function disablePublicPageFromRequest(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 160);
  const context = await requireProjectOwner(request, projectId);
  const settingsRef = context.projectRef.collection("publicSettings").doc("profile");
  const settingsSnapshot = await settingsRef.get();
  if (!settingsSnapshot.exists) return { publicSlug: "", repairedCounts: { pageRepaired: false, postsSynced: 0, postsRemoved: 0 } };
  await settingsRef.set({ isPublic: false, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  const settings = settingsSnapshot.data() || {};
  const publicSlug = safeString(settings.publicSlug, 80);
  if (publicSlug) {
    await context.db.collection("publicLaunchPages").doc(publicSlug).set({ isPublic: false, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    await removePublicPosts(context.db, publicSlug);
  }
  return { publicSlug, repairedCounts: { pageRepaired: Boolean(publicSlug), postsSynced: 0, postsRemoved: 0 } };
}
