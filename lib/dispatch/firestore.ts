import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";
import { createDefaultPublicSettings } from "./defaults";
import { generateDispatchSlug, validatePublicSlug } from "./slugs";
import { defaultDispatchStyleKey, isDispatchStyleKey } from "./styles";
import {
  normalizeTags,
  safeBoolean,
  safeDispatchStatus,
  safeNumber,
  safeString,
  safeUpdateType,
  validateOptionalUrl
} from "./utils";
import type {
  DispatchPost,
  DispatchPostFormValues,
  PublicDispatchPost,
  PublicLaunchPage,
  PublicModerationFields,
  PublicModerationStatus,
  PublicSettings,
  PublicSettingsFormValues
} from "./types";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeTags(value: unknown) {
  return normalizeTags(Array.isArray(value) ? value.map(String) : []);
}

function safeModerationStatus(value: unknown): PublicModerationStatus {
  return value === "Flagged" || value === "Disabled" || value === "Under Review" ? value : "Active";
}

function publicModerationPayload(data?: DocumentData | null): PublicModerationFields {
  return {
    moderationStatus: safeModerationStatus(data?.moderationStatus),
    disabledByAdmin: safeBoolean(data?.disabledByAdmin),
    disabledReason: safeString(data?.disabledReason),
    disabledAt: timestampOrNull(data?.disabledAt),
    reviewedAt: timestampOrNull(data?.reviewedAt),
    reviewedBy: safeString(data?.reviewedBy)
  };
}

function publicMetricsPayload(data?: DocumentData | null) {
  return {
    viewCount: safeNumber(data?.viewCount),
    updatesViewCount: safeNumber(data?.updatesViewCount),
    ctaClickCount: safeNumber(data?.ctaClickCount),
    shareCount: safeNumber(data?.shareCount)
  };
}

export function normalizeDispatchPost(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): DispatchPost {
  const data = snapshot.data();
  return {
    id: safeString(data.id || snapshot.id),
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    title: safeString(data.title || "Untitled update"),
    slug: safeString(data.slug || snapshot.id),
    summary: safeString(data.summary),
    content: safeString(data.content),
    updateType: safeUpdateType(data.updateType),
    status: safeDispatchStatus(data.status),
    version: safeString(data.version),
    tags: safeTags(data.tags),
    coverImageUrl: safeString(data.coverImageUrl),
    linkedCaptionId: safeString(data.linkedCaptionId),
    linkedDesignId: safeString(data.linkedDesignId),
    featured: safeBoolean(data.featured),
    pinned: safeBoolean(data.pinned),
    publishedAt: timestampOrNull(data.publishedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    archivedAt: timestampOrNull(data.archivedAt),
    viewCount: safeNumber(data.viewCount),
    shareCount: safeNumber(data.shareCount)
  };
}

export function normalizePublicSettings(data: DocumentData): PublicSettings {
  return {
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    publicSlug: safeString(data.publicSlug),
    isPublic: safeBoolean(data.isPublic),
    publicTitle: safeString(data.publicTitle),
    publicTagline: safeString(data.publicTagline),
    publicDescription: safeString(data.publicDescription),
    publicCta: safeString(data.publicCta || "Visit project"),
    publicUrl: safeString(data.publicUrl),
    dispatchStyleKey: isDispatchStyleKey(data.dispatchStyleKey) ? data.dispatchStyleKey : defaultDispatchStyleKey,
    showBranding: safeBoolean(data.showBranding, true),
    showTimeline: safeBoolean(data.showTimeline, true),
    showSocialLinks: safeBoolean(data.showSocialLinks, true),
    showLaunchScore: safeBoolean(data.showLaunchScore, true),
    showReportsBadge: safeBoolean(data.showReportsBadge, true),
    seoTitle: safeString(data.seoTitle),
    seoDescription: safeString(data.seoDescription),
    ogImageUrl: safeString(data.ogImageUrl),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizePublicLaunchPage(data: DocumentData): PublicLaunchPage {
  const colors = typeof data.brandColors === "object" && data.brandColors !== null ? data.brandColors : {};
  const socialLinks = typeof data.socialLinks === "object" && data.socialLinks !== null ? data.socialLinks : {};
  return {
    ...normalizePublicSettings(data),
    projectName: safeString(data.projectName),
    projectType: safeString(data.projectType),
    logoUrl: safeString(data.logoUrl),
    brandColors: {
      primaryColor: safeString(colors.primaryColor || "#11100D"),
      secondaryColor: safeString(colors.secondaryColor || "#F7F1E6"),
      accentColor: safeString(colors.accentColor || "#D6B76A"),
      backgroundColor: safeString(colors.backgroundColor || "#FFF8EC"),
      textColor: safeString(colors.textColor || "#111111")
    },
    socialLinks: Object.fromEntries(
      Object.entries(socialLinks as Record<string, unknown>).map(([key, value]) => [key, safeString(value)])
    ),
    launchReadinessScore: safeNumber(data.launchReadinessScore),
    ...publicMetricsPayload(data),
    ...publicModerationPayload(data)
  };
}

export function normalizePublicDispatchPost(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): PublicDispatchPost {
  const data = snapshot.data();
  return {
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    postId: safeString(data.postId),
    slug: safeString(data.slug || snapshot.id),
    title: safeString(data.title || "Untitled update"),
    summary: safeString(data.summary),
    content: safeString(data.content),
    updateType: safeUpdateType(data.updateType),
    version: safeString(data.version),
    tags: safeTags(data.tags),
    coverImageUrl: safeString(data.coverImageUrl),
    featured: safeBoolean(data.featured),
    pinned: safeBoolean(data.pinned),
    publishedAt: timestampOrNull(data.publishedAt),
    updatedAt: timestampOrNull(data.updatedAt),
    viewCount: safeNumber(data.viewCount),
    shareCount: safeNumber(data.shareCount)
  };
}

export function dispatchPostToForm(post: DispatchPost): DispatchPostFormValues {
  return {
    postId: post.id,
    projectId: post.projectId,
    ownerId: post.ownerId,
    title: post.title,
    slug: post.slug,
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
    publishedAt: post.publishedAt,
    archivedAt: post.archivedAt,
    viewCount: post.viewCount,
    shareCount: post.shareCount
  };
}

export function validateDispatchPost(values: DispatchPostFormValues) {
  if (!values.title.trim()) return "Add a title before saving this dispatch post.";
  if (values.title.length > 180) return "Keep the dispatch title under 180 characters.";
  if (!values.slug.trim()) return "Add a URL slug for this post.";
  const slugError = validatePublicSlug(values.slug);
  if (slugError) return slugError;
  if (values.summary.length > 400) return "Keep the summary under 400 characters.";
  if (values.content.length > 12000) return "Keep the content under 12,000 characters.";
  return validateOptionalUrl(values.coverImageUrl, "Cover image URL");
}

export function validatePublicSettings(values: PublicSettingsFormValues) {
  const slugError = validatePublicSlug(values.publicSlug);
  if (slugError) return slugError;
  if (!values.publicTitle.trim()) return "Add a public page title.";
  if (values.publicTitle.length > 160) return "Keep the public title under 160 characters.";
  if (values.publicDescription.length > 2000) return "Keep the public description under 2,000 characters.";
  if (!isDispatchStyleKey(values.dispatchStyleKey)) return "Choose a valid Dispatch page style.";
  return (
    validateOptionalUrl(values.publicUrl, "Public URL") ||
    validateOptionalUrl(values.ogImageUrl, "OG image URL")
  );
}

function publicPagePayload(
  project: LaunchProject,
  settings: PublicSettingsFormValues,
  brandProfile: BrandVaultProfile | null,
  moderation?: PublicModerationFields | null,
  metrics?: ReturnType<typeof publicMetricsPayload> | null
) {
  const moderationFields = moderation || publicModerationPayload();
  const metricFields = metrics || publicMetricsPayload();
  return {
    projectId: project.id,
    ownerId: project.ownerId,
    publicSlug: settings.publicSlug,
    isPublic: settings.isPublic,
    projectName: project.projectName,
    projectType: project.projectType,
    publicTitle: settings.publicTitle,
    publicTagline: settings.publicTagline,
    publicDescription: settings.publicDescription,
    publicCta: settings.publicCta,
    publicUrl: settings.publicUrl,
    dispatchStyleKey: settings.dispatchStyleKey || defaultDispatchStyleKey,
    logoUrl: brandProfile?.logoUrl || "",
    brandColors: {
      primaryColor: brandProfile?.primaryColor || "#11100D",
      secondaryColor: brandProfile?.secondaryColor || "#F7F1E6",
      accentColor: brandProfile?.accentColor || "#D6B76A",
      backgroundColor: brandProfile?.backgroundColor || "#FFF8EC",
      textColor: brandProfile?.textColor || "#111111"
    },
    socialLinks: brandProfile?.socialLinks || {},
    seoTitle: settings.seoTitle,
    seoDescription: settings.seoDescription,
    ogImageUrl: settings.ogImageUrl,
    showBranding: settings.showBranding,
    showTimeline: settings.showTimeline,
    showSocialLinks: settings.showSocialLinks,
    showLaunchScore: settings.showLaunchScore,
    showReportsBadge: settings.showReportsBadge,
    launchReadinessScore: project.launchReadinessScore,
    viewCount: metricFields.viewCount,
    updatesViewCount: metricFields.updatesViewCount,
    ctaClickCount: metricFields.ctaClickCount,
    shareCount: metricFields.shareCount,
    moderationStatus: moderationFields.moderationStatus,
    disabledByAdmin: moderationFields.disabledByAdmin,
    disabledReason: moderationFields.disabledReason,
    disabledAt: moderationFields.disabledAt,
    reviewedAt: moderationFields.reviewedAt,
    reviewedBy: moderationFields.reviewedBy,
    updatedAt: serverTimestamp()
  };
}

function publicPostPayload(project: LaunchProject, post: DispatchPost) {
  return {
    projectId: project.id,
    ownerId: project.ownerId,
    postId: post.id,
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    content: post.content,
    updateType: post.updateType,
    version: post.version,
    tags: post.tags,
    coverImageUrl: post.coverImageUrl,
    featured: post.featured,
    pinned: post.pinned,
    publishedAt: post.publishedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
    viewCount: post.viewCount || 0,
    shareCount: post.shareCount || 0
  };
}

export async function getPublicSettings(projectId: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const snapshot = await getDoc(doc(db, "projects", projectId, "publicSettings", "profile"));
  return snapshot.exists() ? normalizePublicSettings(snapshot.data()) : null;
}

export async function savePublicSettings(
  project: LaunchProject,
  ownerId: string,
  values: PublicSettingsFormValues,
  brandProfile: BrandVaultProfile | null,
  publishedPosts: DispatchPost[] = []
) {
  const validation = validatePublicSettings(values);
  if (validation) throw new Error(validation);

  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const settingsRef = doc(db, "projects", project.id, "publicSettings", "profile");
  const existingSettings = await getDoc(settingsRef);
  const existing = existingSettings.exists() ? normalizePublicSettings(existingSettings.data()) : null;
  const publicRef = doc(db, "publicLaunchPages", values.publicSlug);
  const existingPublic = await getDoc(publicRef);

  if (existingPublic.exists() && existingPublic.data().ownerId !== ownerId) {
    throw new Error("That public slug is already in use. Try another slug.");
  }

  await setDoc(
    settingsRef,
    {
      ...values,
      ownerId,
      projectId: project.id,
      createdAt: existingSettings.exists() ? existingSettings.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  if (existing?.publicSlug && existing.publicSlug !== values.publicSlug) {
    const oldPublicRef = doc(db, "publicLaunchPages", existing.publicSlug);
    const oldPublic = await getDoc(oldPublicRef);
    await setDoc(
      oldPublicRef,
      {
        ...publicPagePayload(
          project,
          { ...values, publicSlug: existing.publicSlug, isPublic: false },
          brandProfile,
          publicModerationPayload(oldPublic.exists() ? oldPublic.data() : null),
          publicMetricsPayload(oldPublic.exists() ? oldPublic.data() : null)
        ),
        createdAt: oldPublic.exists() ? oldPublic.data().createdAt || serverTimestamp() : existing.createdAt || serverTimestamp()
      },
      { merge: true }
    );
  }

  await setDoc(
    publicRef,
    {
      ...publicPagePayload(
      project,
      values,
      brandProfile,
      publicModerationPayload(existingPublic.exists() ? existingPublic.data() : null),
      publicMetricsPayload(existingPublic.exists() ? existingPublic.data() : null)
    ),
      createdAt: existingPublic.exists() ? existingPublic.data().createdAt || serverTimestamp() : serverTimestamp()
    },
    { merge: true }
  );

  if (values.isPublic) {
    await Promise.all(
      publishedPosts.map((post) => syncPublicDispatchPost(project, values.publicSlug, post))
    );
  }
}

export async function saveDispatchPost(projectId: string, ownerId: string, values: DispatchPostFormValues) {
  const validation = validateDispatchPost(values);
  if (validation) throw new Error(validation);

  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const postRef = values.postId
    ? doc(db, "projects", projectId, "dispatchPosts", values.postId)
    : doc(collection(db, "projects", projectId, "dispatchPosts"));
  const existing = values.postId ? await getDoc(postRef) : null;
  const postId = postRef.id;

  await setDoc(
    postRef,
    {
      id: postId,
      projectId,
      ownerId,
      title: values.title.trim() || "Untitled update",
      slug: values.slug.trim() || generateDispatchSlug(values.title),
      summary: values.summary.trim(),
      content: values.content.trim(),
      updateType: values.updateType,
      status: values.status || "Draft",
      version: values.version.trim(),
      tags: normalizeTags(values.tags),
      coverImageUrl: values.coverImageUrl.trim(),
      linkedCaptionId: values.linkedCaptionId || "",
      linkedDesignId: values.linkedDesignId || "",
      featured: values.featured,
      pinned: values.pinned,
      publishedAt: existing?.exists() ? existing.data().publishedAt || null : values.publishedAt || null,
      archivedAt: existing?.exists() ? existing.data().archivedAt || null : null,
      viewCount: existing?.exists() ? existing.data().viewCount || 0 : 0,
      shareCount: existing?.exists() ? existing.data().shareCount || 0 : 0,
      createdAt: existing?.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return postId;
}

export async function syncPublicLaunchPage(
  project: LaunchProject,
  settings: PublicSettingsFormValues,
  brandProfile: BrandVaultProfile | null
) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const publicRef = doc(db, "publicLaunchPages", settings.publicSlug);
  const existing = await getDoc(publicRef);
  await setDoc(
    publicRef,
    {
      ...publicPagePayload(
        project,
        settings,
        brandProfile,
        publicModerationPayload(existing.exists() ? existing.data() : null),
        publicMetricsPayload(existing.exists() ? existing.data() : null)
      ),
      createdAt: existing.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp()
    },
    { merge: true }
  );
}

export async function syncPublicDispatchPost(project: LaunchProject, publicSlug: string, post: DispatchPost) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await setDoc(
    doc(db, "publicLaunchPages", publicSlug, "posts", post.slug),
    publicPostPayload(project, post),
    { merge: true }
  );
}

export async function removePublicDispatchPost(publicSlug: string, postSlug: string) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await deleteDoc(doc(db, "publicLaunchPages", publicSlug, "posts", postSlug));
}

export async function publishDispatchPost(
  project: LaunchProject,
  post: DispatchPost,
  settings: PublicSettings | PublicSettingsFormValues | null,
  brandProfile: BrandVaultProfile | null
) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const nextPost = { ...post, status: "Published" as const, publishedAt: post.publishedAt || Timestamp.now() };
  await updateDoc(doc(db, "projects", project.id, "dispatchPosts", post.id), {
    status: "Published",
    publishedAt: post.publishedAt || serverTimestamp(),
    archivedAt: null,
    updatedAt: serverTimestamp()
  });

  if (settings?.isPublic) {
    await syncPublicLaunchPage(project, { ...createDefaultPublicSettings(project, brandProfile), ...settings }, brandProfile);
    await syncPublicDispatchPost(project, settings.publicSlug, nextPost);
  }
}

export async function unpublishDispatchPost(projectId: string, post: DispatchPost, settings: PublicSettings | PublicSettingsFormValues | null) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await updateDoc(doc(db, "projects", projectId, "dispatchPosts", post.id), {
    status: "Draft",
    updatedAt: serverTimestamp()
  });

  if (settings?.publicSlug) {
    await removePublicDispatchPost(settings.publicSlug, post.slug);
  }
}

export async function archiveDispatchPost(projectId: string, post: DispatchPost, settings: PublicSettings | PublicSettingsFormValues | null) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await updateDoc(doc(db, "projects", projectId, "dispatchPosts", post.id), {
    status: "Archived",
    archivedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  if (settings?.publicSlug) {
    await removePublicDispatchPost(settings.publicSlug, post.slug);
  }
}

export async function duplicateDispatchPost(projectId: string, ownerId: string, post: DispatchPost) {
  return saveDispatchPost(projectId, ownerId, {
    projectId,
    ownerId,
    title: `${post.title} Copy`,
    slug: generateDispatchSlug(`${post.title} Copy`),
    summary: post.summary,
    content: post.content,
    updateType: post.updateType,
    status: "Draft",
    version: post.version,
    tags: post.tags,
    coverImageUrl: post.coverImageUrl,
    linkedCaptionId: post.linkedCaptionId,
    linkedDesignId: post.linkedDesignId,
    featured: false,
    pinned: false
  });
}
