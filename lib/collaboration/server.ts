import { randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { PLAN_CONFIG } from "@/lib/billing/plans";
import type { PlanId } from "@/lib/billing/types";
import {
  reviewAllowsComment,
  reviewAllowsDecision,
  safeApprovalStatus,
  safeCommentTargetType,
  safeReviewAccess,
  safeReviewItemType,
  safeWorkspaceRole,
  stringValue,
  workspaceSlugFromName
} from "@/lib/collaboration/utils";
import type {
  ReviewItemRef,
  ReviewSnapshotItem,
  WorkspaceRole
} from "@/lib/collaboration/types";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";

type AdminDb = ReturnType<typeof getAdminDb>;
type AdminDocRef = ReturnType<ReturnType<AdminDb["collection"]>["doc"]>;

type ProjectContext = Awaited<ReturnType<typeof requireUser>> & {
  projectRef: AdminDocRef;
  project: Record<string, unknown> & { workspaceId: string };
  workspaceId: string;
  role: WorkspaceRole;
};

export class CollaborationApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
    this.name = "CollaborationApiError";
  }
}

export function collaborationJsonError(error: unknown) {
  const message = error instanceof Error ? error.message : "Collaboration action failed.";
  const status = error instanceof CollaborationApiError ? error.status : 400;
  return NextResponse.json({ ok: false, errorMessage: message }, { status });
}

function safeString(value: unknown, max = 1000) {
  return String(value || "").trim().slice(0, max);
}

function cleanEmail(value: unknown) {
  return safeString(value, 320).toLowerCase();
}

function token() {
  return randomBytes(24).toString("hex");
}

function getAppUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (configured) return configured;
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

function effectivePlan(userData: Record<string, unknown>): PlanId {
  const plan = userData.plan === "pro" || userData.plan === "studio" ? userData.plan : "free";
  if (plan === "free") return "free";
  if (userData.planStatus !== "active") return "free";
  const expiresAt = userData.planExpiresAt as Timestamp | undefined;
  if (expiresAt && expiresAt.toDate().getTime() < Date.now()) return "free";
  return plan;
}

async function requireUser(request: Request) {
  const auth = await verifyFirebaseIdToken(request.headers.get("authorization"));
  const db = getAdminDb();
  const userRef = db.collection("users").doc(auth.uid);
  const snapshot = await userRef.get();
  const data = snapshot.data() || {};
  return {
    uid: auth.uid,
    email: stringValue(data.email, auth.email || ""),
    name: stringValue(data.name, auth.name || auth.email || "LaunchForge User"),
    db,
    userRef,
    userData: data,
    plan: effectivePlan(data)
  };
}

function memberLimitForPlan(plan: PlanId) {
  return PLAN_CONFIG[plan].entitlements.maxWorkspaceMembers;
}

function reviewLimitForPlan(plan: PlanId) {
  return PLAN_CONFIG[plan].entitlements.maxClientReviewLinks;
}

function approvalsEnabledForPlan(plan: PlanId) {
  return PLAN_CONFIG[plan].entitlements.clientApprovalsEnabled;
}

export async function ensureDefaultWorkspaceForUser(request: Request) {
  const actor = await requireUser(request);
  const currentId = stringValue(actor.userData.defaultWorkspaceId);
  if (currentId) {
    const existing = await actor.db.collection("workspaces").doc(currentId).get();
    if (existing.exists) return { workspaceId: currentId };
  }

  const workspaceRef = actor.db.collection("workspaces").doc();
  const workspaceId = workspaceRef.id;
  const workspaceName = `${actor.name.split(" ")[0] || "Personal"} workspace`;
  const memberRef = workspaceRef.collection("members").doc(actor.uid);

  await actor.db.runTransaction(async (transaction) => {
    transaction.set(workspaceRef, {
      id: workspaceId,
      ownerId: actor.uid,
      name: workspaceName,
      slug: workspaceSlugFromName(workspaceName, workspaceId.slice(0, 5)),
      description: "Personal LaunchForge workspace.",
      plan: actor.plan,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      archivedAt: null,
      isArchived: false
    });
    transaction.set(memberRef, {
      id: actor.uid,
      workspaceId,
      userId: actor.uid,
      email: actor.email,
      name: actor.name,
      role: "owner",
      status: "active",
      invitedBy: actor.uid,
      invitedAt: FieldValue.serverTimestamp(),
      acceptedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    transaction.set(actor.userRef, {
      defaultWorkspaceId: workspaceId,
      activeWorkspaceId: workspaceId,
      workspaceIds: FieldValue.arrayUnion(workspaceId),
      teamOnboardingCompleted: true,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  });

  return { workspaceId };
}

async function getWorkspaceRole(db: AdminDb, workspaceId: string, uid: string) {
  const snapshot = await db.collection("workspaces").doc(workspaceId).collection("members").doc(uid).get();
  const data = snapshot.data();
  if (!snapshot.exists || data?.status !== "active") return null;
  return safeWorkspaceRole(data.role);
}

async function requireWorkspaceRole(request: Request, workspaceId: string, roles: WorkspaceRole[]) {
  const actor = await requireUser(request);
  const role = await getWorkspaceRole(actor.db, workspaceId, actor.uid);
  if (!role || !roles.includes(role)) throw new CollaborationApiError("You do not have permission for this workspace.", 403);
  return { ...actor, role, workspaceId };
}

async function getProjectContext(request: Request, projectId: string, roles: WorkspaceRole[]): Promise<ProjectContext> {
  const actor = await requireUser(request);
  const projectRef = actor.db.collection("projects").doc(projectId);
  const projectSnapshot = await projectRef.get();
  if (!projectSnapshot.exists) throw new CollaborationApiError("Project not found.", 404);
  const project = projectSnapshot.data() || {};
  let workspaceId = stringValue(project.workspaceId);

  if (!workspaceId && project.ownerId === actor.uid) {
    const ensured = await ensureDefaultWorkspaceForUser(request);
    workspaceId = ensured.workspaceId;
    await projectRef.set({
      workspaceId,
      projectAccessMode: "workspace",
      collaborators: [],
      lastCollaborationAt: null,
      requiresApprovalBeforePublish: false,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  }

  if (project.ownerId === actor.uid && !workspaceId) {
    return { ...actor, projectRef, project: { ...project, workspaceId }, workspaceId, role: "owner" as WorkspaceRole };
  }

  const role = workspaceId ? await getWorkspaceRole(actor.db, workspaceId, actor.uid) : null;
  if (project.ownerId !== actor.uid && (!role || !roles.includes(role))) {
    throw new CollaborationApiError("You do not have permission for this project.", 403);
  }
  if (project.ownerId === actor.uid && (!role || !roles.includes(role))) {
    return { ...actor, projectRef, project: { ...project, workspaceId }, workspaceId, role: "owner" as WorkspaceRole };
  }
  return { ...actor, projectRef, project: { ...project, workspaceId }, workspaceId, role: (role || "owner") as WorkspaceRole };
}

async function writeActivity(db: AdminDb, input: {
  workspaceId: string;
  projectId?: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  targetTitle: string;
  description: string;
  metadata?: Record<string, unknown>;
}) {
  const ref = db.collection("activityLogs").doc();
  await ref.set({
    id: ref.id,
    workspaceId: input.workspaceId,
    projectId: input.projectId || "",
    actorId: input.actorId,
    actorName: input.actorName,
    actorEmail: input.actorEmail,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    targetTitle: input.targetTitle,
    description: input.description,
    metadata: input.metadata || {},
    createdAt: FieldValue.serverTimestamp()
  });
}

export async function inviteWorkspaceMember(request: Request, body: Record<string, unknown>) {
  const workspaceId = safeString(body.workspaceId, 120);
  const email = cleanEmail(body.email);
  const role = safeWorkspaceRole(body.role);
  if (!email || !email.includes("@")) throw new CollaborationApiError("Enter a valid email address.");
  if (role === "owner") throw new CollaborationApiError("Owner role cannot be assigned by invitation.");

  const actor = await requireWorkspaceRole(request, workspaceId, ["owner", "admin"]);
  const members = await actor.db.collection("workspaces").doc(workspaceId).collection("members").where("status", "==", "active").get();
  const pending = await actor.db.collection("workspaceInvitations").where("workspaceId", "==", workspaceId).where("status", "==", "pending").get();
  const limit = memberLimitForPlan(actor.plan);
  if (limit >= 0 && members.size + pending.size >= limit) {
    throw new CollaborationApiError("Your current plan has reached the workspace member limit.", 402);
  }

  const inviteToken = token();
  const invitationRef = actor.db.collection("workspaceInvitations").doc(inviteToken);
  const expiresAt = Timestamp.fromMillis(Date.now() + 1000 * 60 * 60 * 24 * 14);
  await invitationRef.set({
    id: inviteToken,
    workspaceId,
    email,
    role,
    invitedBy: actor.uid,
    invitedByEmail: actor.email,
    token: inviteToken,
    status: "pending",
    expiresAt,
    acceptedAt: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "member_invited",
    targetType: "workspaceInvitation",
    targetId: inviteToken,
    targetTitle: email,
    description: `${actor.name} invited ${email} as ${role}.`
  });

  return { invitationId: inviteToken, inviteLink: `${getAppUrl(request)}/invite/${inviteToken}` };
}

export async function acceptWorkspaceInvitation(request: Request, invitationToken: string) {
  const actor = await requireUser(request);
  const invitationRef = actor.db.collection("workspaceInvitations").doc(invitationToken);
  const invitationSnapshot = await invitationRef.get();
  if (!invitationSnapshot.exists) throw new CollaborationApiError("Invitation not found.", 404);
  const invitation = invitationSnapshot.data() || {};
  if (invitation.status !== "pending") throw new CollaborationApiError("This invitation is no longer active.");
  const expiresAt = invitation.expiresAt as Timestamp | undefined;
  if (expiresAt && expiresAt.toDate().getTime() < Date.now()) {
    await invitationRef.set({ status: "expired", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    throw new CollaborationApiError("This invitation has expired.");
  }
  if (cleanEmail(actor.email) !== cleanEmail(invitation.email)) {
    throw new CollaborationApiError("Sign in with the invited email address to accept this invitation.", 403);
  }

  const workspaceId = safeString(invitation.workspaceId, 120);
  const role = safeWorkspaceRole(invitation.role);
  const memberRef = actor.db.collection("workspaces").doc(workspaceId).collection("members").doc(actor.uid);
  await actor.db.runTransaction(async (transaction) => {
    transaction.set(memberRef, {
      id: actor.uid,
      workspaceId,
      userId: actor.uid,
      email: actor.email,
      name: actor.name,
      role,
      status: "active",
      invitedBy: stringValue(invitation.invitedBy),
      invitedAt: invitation.createdAt || FieldValue.serverTimestamp(),
      acceptedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    transaction.set(invitationRef, { status: "accepted", acceptedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    transaction.set(actor.userRef, {
      activeWorkspaceId: workspaceId,
      workspaceIds: FieldValue.arrayUnion(workspaceId),
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
  });

  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "member_joined",
    targetType: "workspaceMember",
    targetId: actor.uid,
    targetTitle: actor.email,
    description: `${actor.name} accepted the workspace invitation.`
  });

  return { workspaceId };
}

export async function updateWorkspaceMemberRole(request: Request, body: Record<string, unknown>) {
  const workspaceId = safeString(body.workspaceId, 120);
  const memberId = safeString(body.memberId, 120);
  const role = safeWorkspaceRole(body.role);
  if (role === "owner") throw new CollaborationApiError("Owner role cannot be assigned here.");
  const actor = await requireWorkspaceRole(request, workspaceId, ["owner", "admin"]);
  if (memberId === actor.uid) throw new CollaborationApiError("You cannot change your own role.");
  await actor.db.collection("workspaces").doc(workspaceId).collection("members").doc(memberId).set({
    role,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "role_changed",
    targetType: "workspaceMember",
    targetId: memberId,
    targetTitle: memberId,
    description: `${actor.name} changed a member role to ${role}.`
  });
  return { memberId };
}

export async function removeWorkspaceMember(request: Request, body: Record<string, unknown>) {
  const workspaceId = safeString(body.workspaceId, 120);
  const memberId = safeString(body.memberId, 120);
  const actor = await requireWorkspaceRole(request, workspaceId, ["owner", "admin"]);
  if (memberId === actor.uid) throw new CollaborationApiError("You cannot remove yourself.");
  await actor.db.collection("workspaces").doc(workspaceId).collection("members").doc(memberId).set({
    status: "removed",
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "member_removed",
    targetType: "workspaceMember",
    targetId: memberId,
    targetTitle: memberId,
    description: `${actor.name} removed a workspace member.`
  });
  return { memberId };
}

export async function saveWorkspaceSettings(request: Request, body: Record<string, unknown>) {
  const workspaceId = safeString(body.workspaceId, 120);
  const actor = await requireWorkspaceRole(request, workspaceId, ["owner", "admin"]);
  const name = safeString(body.name, 160) || "LaunchForge workspace";
  const description = safeString(body.description, 1000);
  await actor.db.collection("workspaces").doc(workspaceId).set({
    name,
    slug: workspaceSlugFromName(name, workspaceId.slice(0, 5)),
    description,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "workspace_updated",
    targetType: "workspace",
    targetId: workspaceId,
    targetTitle: name,
    description: `${actor.name} updated workspace settings.`
  });
  return { workspaceId };
}

export async function archiveWorkspace(request: Request, body: Record<string, unknown>) {
  const workspaceId = safeString(body.workspaceId, 120);
  const actor = await requireWorkspaceRole(request, workspaceId, ["owner"]);
  await actor.db.collection("workspaces").doc(workspaceId).set({
    isArchived: true,
    archivedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId,
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "workspace_archived",
    targetType: "workspace",
    targetId: workspaceId,
    targetTitle: workspaceId,
    description: `${actor.name} archived the workspace.`
  });
  return { workspaceId };
}

async function snapshotReviewItem(context: ProjectContext, item: ReviewItemRef): Promise<ReviewSnapshotItem> {
  const projectId = stringValue(context.project.id, context.projectRef.id);
  if (item.type === "caption") {
    const snap = await context.projectRef.collection("captions").doc(item.id).get();
    const data = snap.data() || {};
    return { ...item, title: stringValue(data.title, item.title), summary: stringValue(data.captionType), content: stringValue(data.content), metadata: { platform: stringValue(data.platform), tone: stringValue(data.tone) } };
  }
  if (item.type === "launchDesign") {
    const snap = await context.projectRef.collection("launchDesigns").doc(item.id).get();
    const data = snap.data() || {};
    const content = data.content && typeof data.content === "object" ? data.content as Record<string, unknown> : {};
    return { ...item, title: stringValue(data.title, item.title), summary: stringValue(data.designType), content: [content.headline, content.subheading, content.body].map((value) => stringValue(value)).filter(Boolean).join("\n\n"), metadata: { format: stringValue(data.format), template: stringValue(data.templateKey) } };
  }
  if (item.type === "dispatchPost") {
    const snap = await context.projectRef.collection("dispatchPosts").doc(item.id).get();
    const data = snap.data() || {};
    return { ...item, title: stringValue(data.title, item.title), summary: stringValue(data.summary), content: stringValue(data.content), metadata: { status: stringValue(data.status), type: stringValue(data.updateType) } };
  }
  return {
    ...item,
    title: item.title || `${stringValue(context.project.projectName, "Project")} report`,
    summary: "Launch readiness summary",
    content: `${stringValue(context.project.projectName, "Project")} has ${Number(context.project.launchReadinessScore || 0)}% Launch Radar readiness, ${Number(context.project.checklistCriticalMissingCount || 0)} critical blockers, and ${Number(context.project.latestAuditScore || 0)}% latest website audit score.`,
    metadata: { projectId }
  };
}

export async function createClientReview(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 120);
  const context = await getProjectContext(request, projectId, ["owner", "admin", "editor"]);
  const activeLinks = await context.db.collection("clientReviewLinks").where("workspaceId", "==", context.workspaceId).where("status", "==", "active").get();
  const limit = reviewLimitForPlan(context.plan);
  if (limit >= 0 && activeLinks.size >= limit) throw new CollaborationApiError("Your current plan has reached the active client review link limit.", 402);

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems.slice(0, 24).map((item) => {
    const data = item && typeof item === "object" ? item as Record<string, unknown> : {};
    return { type: safeReviewItemType(data.type), id: safeString(data.id, 120), title: safeString(data.title, 160) };
  }).filter((item) => item.id);
  if (!items.length) throw new CollaborationApiError("Select at least one item for review.");

  const reviewToken = token();
  const reviewRef = context.db.collection("clientReviewLinks").doc(reviewToken);
  const accessLevel = safeReviewAccess(body.accessLevel);
  const expiresAt = safeString(body.expiresAt, 80) ? Timestamp.fromDate(new Date(safeString(body.expiresAt, 80))) : Timestamp.fromMillis(Date.now() + 1000 * 60 * 60 * 24 * 14);
  const snapshotItems = await Promise.all(items.map((item) => snapshotReviewItem(context, item)));

  await reviewRef.set({
    id: reviewToken,
    workspaceId: context.workspaceId,
    projectId,
    ownerId: stringValue(context.project.ownerId, context.uid),
    title: safeString(body.title, 180) || "Client review",
    description: safeString(body.description, 1000),
    token: reviewToken,
    status: "active",
    accessLevel,
    allowedItemTypes: [...new Set(items.map((item) => item.type))],
    allowedItemIds: items,
    itemSnapshots: snapshotItems,
    expiresAt,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    createdBy: context.uid,
    approvedAt: null,
    rejectedAt: null
  });
  await writeActivity(context.db, {
    workspaceId: context.workspaceId,
    projectId,
    actorId: context.uid,
    actorName: context.name,
    actorEmail: context.email,
    action: "review_link_created",
    targetType: "clientReviewLink",
    targetId: reviewToken,
    targetTitle: safeString(body.title, 180) || "Client review",
    description: `${context.name} created a client review link.`
  });
  return { reviewId: reviewToken, reviewLink: `${getAppUrl(request)}/review/${reviewToken}` };
}

export async function disableClientReview(request: Request, reviewId: string) {
  const actor = await requireUser(request);
  const reviewRef = actor.db.collection("clientReviewLinks").doc(reviewId);
  const reviewSnapshot = await reviewRef.get();
  if (!reviewSnapshot.exists) throw new CollaborationApiError("Review link not found.", 404);
  const review = reviewSnapshot.data() || {};
  await requireWorkspaceRole(request, stringValue(review.workspaceId), ["owner", "admin", "editor"]);
  await reviewRef.set({ status: "disabled", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId: stringValue(review.workspaceId),
    projectId: stringValue(review.projectId),
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "review_link_disabled",
    targetType: "clientReviewLink",
    targetId: reviewId,
    targetTitle: stringValue(review.title),
    description: `${actor.name} disabled a client review link.`
  });
  return { reviewId };
}

async function getActiveReviewByToken(db: AdminDb, reviewToken: string) {
  const snapshot = await db.collection("clientReviewLinks").doc(reviewToken).get();
  if (!snapshot.exists) throw new CollaborationApiError("Review link not found.", 404);
  const data = snapshot.data() || {};
  const expiresAt = data.expiresAt as Timestamp | undefined;
  if (data.status !== "active" || (expiresAt && expiresAt.toDate().getTime() < Date.now())) {
    throw new CollaborationApiError("This review link is no longer available.", 410);
  }
  return { ref: snapshot.ref, data };
}

export async function getPublicReview(reviewToken: string) {
  const db = getAdminDb();
  const { data } = await getActiveReviewByToken(db, reviewToken);
  const allowed = Array.isArray(data.allowedItemIds) ? data.allowedItemIds : [];
  const allowedKeys = new Set(
    allowed
      .map((item) => {
        const next = item && typeof item === "object" ? item as Record<string, unknown> : {};
        return `${safeReviewItemType(next.type)}:${safeString(next.id, 120)}`;
      })
      .filter((key) => !key.endsWith(":"))
  );
  const commentsSnapshot = await db.collection("comments").where("source", "==", "client_review").where("projectId", "==", stringValue(data.projectId)).get();
  const approvalsSnapshot = await db.collection("approvals").where("projectId", "==", stringValue(data.projectId)).get();
  return {
    review: {
      id: stringValue(data.id),
      title: stringValue(data.title),
      description: stringValue(data.description),
      accessLevel: safeReviewAccess(data.accessLevel),
      expiresAt: data.expiresAt || null,
      items: Array.isArray(data.itemSnapshots) ? data.itemSnapshots : []
    },
    comments: commentsSnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((comment) => {
        const data = comment as Record<string, unknown>;
        return allowedKeys.has(`${safeReviewItemType(data.targetType)}:${safeString(data.targetId, 120)}`);
      }),
    approvals: approvalsSnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((approval) => {
        const data = approval as Record<string, unknown>;
        return allowedKeys.has(`${safeReviewItemType(data.targetType)}:${safeString(data.targetId, 120)}`);
      })
  };
}

export async function addClientReviewComment(reviewToken: string, body: Record<string, unknown>) {
  const db = getAdminDb();
  const { data } = await getActiveReviewByToken(db, reviewToken);
  const accessLevel = safeReviewAccess(data.accessLevel);
  if (!reviewAllowsComment(accessLevel)) throw new CollaborationApiError("This review link does not allow comments.", 403);
  const allowed = Array.isArray(data.allowedItemIds) ? data.allowedItemIds : [];
  const targetType = safeReviewItemType(body.targetType);
  const targetId = safeString(body.targetId, 120);
  if (!allowed.some((item) => item?.type === targetType && item?.id === targetId)) throw new CollaborationApiError("This item is not part of the review.", 403);
  const bodyText = safeString(body.body, 2000);
  if (!bodyText) throw new CollaborationApiError("Comment cannot be empty.");

  const ref = db.collection("comments").doc();
  await ref.set({
    id: ref.id,
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    targetType,
    targetId,
    targetTitle: safeString(body.targetTitle, 180),
    parentId: "",
    authorId: "",
    authorName: safeString(body.authorName, 160) || "Client reviewer",
    authorEmail: cleanEmail(body.authorEmail),
    authorRole: "client",
    source: "client_review",
    body: bodyText,
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    resolvedAt: null,
    resolvedBy: ""
  });
  await writeActivity(db, {
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    actorId: "",
    actorName: safeString(body.authorName, 160) || "Client reviewer",
    actorEmail: cleanEmail(body.authorEmail),
    action: "comment_added",
    targetType,
    targetId,
    targetTitle: safeString(body.targetTitle, 180),
    description: "A client reviewer added a comment."
  });
  return { commentId: ref.id };
}

export async function submitClientReviewDecision(reviewToken: string, body: Record<string, unknown>) {
  const db = getAdminDb();
  const { data } = await getActiveReviewByToken(db, reviewToken);
  const accessLevel = safeReviewAccess(data.accessLevel);
  if (!reviewAllowsDecision(accessLevel)) throw new CollaborationApiError("This review link does not allow approval decisions.", 403);
  const targetType = safeReviewItemType(body.targetType);
  if (targetType === "report") throw new CollaborationApiError("Reports can be reviewed with comments, but approvals are for captions, designs, and posts.");
  const targetId = safeString(body.targetId, 120);
  const allowed = Array.isArray(data.allowedItemIds) ? data.allowedItemIds : [];
  if (!allowed.some((item) => item?.type === targetType && item?.id === targetId)) throw new CollaborationApiError("This item is not part of the review.", 403);
  const status = safeApprovalStatus(body.status);
  if (!["approved", "changes_requested", "rejected"].includes(status)) throw new CollaborationApiError("Invalid approval decision.");
  const ref = db.collection("approvals").doc();
  await ref.set({
    id: ref.id,
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    targetType,
    targetId,
    targetTitle: safeString(body.targetTitle, 180),
    requestedBy: stringValue(data.createdBy),
    requestedAt: FieldValue.serverTimestamp(),
    reviewerEmail: cleanEmail(body.reviewerEmail),
    reviewerUserId: "",
    status,
    decisionNote: safeString(body.decisionNote, 1000),
    decidedAt: FieldValue.serverTimestamp(),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  await writeActivity(db, {
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    actorId: "",
    actorName: safeString(body.reviewerName, 160) || "Client reviewer",
    actorEmail: cleanEmail(body.reviewerEmail),
    action: status === "approved" ? "item_approved" : "changes_requested",
    targetType,
    targetId,
    targetTitle: safeString(body.targetTitle, 180),
    description: `Client reviewer submitted ${status.replace("_", " ")}.`
  });
  return { approvalId: ref.id };
}

export async function requestApproval(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 120);
  const context = await getProjectContext(request, projectId, ["owner", "admin", "editor"]);
  if (!approvalsEnabledForPlan(context.plan)) throw new CollaborationApiError("Upgrade to unlock approval workflows.", 402);
  const targetType = safeCommentTargetType(body.targetType);
  if (!["caption", "launchDesign", "dispatchPost"].includes(targetType)) throw new CollaborationApiError("Approvals are available for captions, launch designs, and Dispatch posts.");
  const ref = context.db.collection("approvals").doc();
  await ref.set({
    id: ref.id,
    workspaceId: context.workspaceId,
    projectId,
    targetType,
    targetId: safeString(body.targetId, 120),
    targetTitle: safeString(body.targetTitle, 180),
    requestedBy: context.uid,
    requestedAt: FieldValue.serverTimestamp(),
    reviewerEmail: cleanEmail(body.reviewerEmail),
    reviewerUserId: "",
    status: "pending",
    decisionNote: "",
    decidedAt: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  await writeActivity(context.db, {
    workspaceId: context.workspaceId,
    projectId,
    actorId: context.uid,
    actorName: context.name,
    actorEmail: context.email,
    action: "approval_requested",
    targetType,
    targetId: safeString(body.targetId, 120),
    targetTitle: safeString(body.targetTitle, 180),
    description: `${context.name} requested approval.`
  });
  return { approvalId: ref.id };
}

export async function addDashboardComment(request: Request, body: Record<string, unknown>) {
  const projectId = safeString(body.projectId, 120);
  const context = await getProjectContext(request, projectId, ["owner", "admin", "editor", "reviewer"]);
  const targetType = safeCommentTargetType(body.targetType);
  const bodyText = safeString(body.body, 2000);
  if (!bodyText) throw new CollaborationApiError("Comment cannot be empty.");
  const ref = context.db.collection("comments").doc();
  await ref.set({
    id: ref.id,
    workspaceId: context.workspaceId,
    projectId,
    targetType,
    targetId: safeString(body.targetId, 120) || projectId,
    targetTitle: safeString(body.targetTitle, 180) || context.project.projectName || "Project",
    parentId: "",
    authorId: context.uid,
    authorName: context.name,
    authorEmail: context.email,
    authorRole: context.role,
    source: "dashboard",
    body: bodyText,
    status: "open",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    resolvedAt: null,
    resolvedBy: ""
  });
  await writeActivity(context.db, {
    workspaceId: context.workspaceId,
    projectId,
    actorId: context.uid,
    actorName: context.name,
    actorEmail: context.email,
    action: "comment_added",
    targetType,
    targetId: safeString(body.targetId, 120) || projectId,
    targetTitle: safeString(body.targetTitle, 180) || stringValue(context.project.projectName, "Project"),
    description: `${context.name} added a dashboard comment.`
  });
  return { commentId: ref.id };
}

export async function resolveDashboardComment(request: Request, commentId: string) {
  const actor = await requireUser(request);
  const ref = actor.db.collection("comments").doc(commentId);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new CollaborationApiError("Comment not found.", 404);
  const comment = snapshot.data() || {};
  await getProjectContext(request, stringValue(comment.projectId), ["owner", "admin", "editor"]);
  await ref.set({
    status: "resolved",
    resolvedAt: FieldValue.serverTimestamp(),
    resolvedBy: actor.uid,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId: stringValue(comment.workspaceId),
    projectId: stringValue(comment.projectId),
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "comment_resolved",
    targetType: stringValue(comment.targetType),
    targetId: stringValue(comment.targetId),
    targetTitle: stringValue(comment.targetTitle),
    description: `${actor.name} resolved a dashboard comment.`
  });
  return { commentId };
}

export async function decideApproval(request: Request, approvalId: string, body: Record<string, unknown>) {
  const actor = await requireUser(request);
  const ref = actor.db.collection("approvals").doc(approvalId);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new CollaborationApiError("Approval not found.", 404);
  const approval = snapshot.data() || {};
  await requireWorkspaceRole(request, stringValue(approval.workspaceId), ["owner", "admin", "editor", "reviewer"]);
  const status = safeApprovalStatus(body.status);
  if (!["approved", "changes_requested", "rejected"].includes(status)) throw new CollaborationApiError("Invalid approval decision.");
  await ref.set({
    status,
    decisionNote: safeString(body.decisionNote, 1000),
    reviewerUserId: actor.uid,
    reviewerEmail: actor.email,
    decidedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId: stringValue(approval.workspaceId),
    projectId: stringValue(approval.projectId),
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: status === "approved" ? "item_approved" : "changes_requested",
    targetType: stringValue(approval.targetType),
    targetId: stringValue(approval.targetId),
    targetTitle: stringValue(approval.targetTitle),
    description: `${actor.name} submitted ${status.replace("_", " ")}.`
  });
  return { approvalId };
}

export async function cancelApproval(request: Request, approvalId: string) {
  const actor = await requireUser(request);
  const ref = actor.db.collection("approvals").doc(approvalId);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new CollaborationApiError("Approval not found.", 404);
  const approval = snapshot.data() || {};
  await requireWorkspaceRole(request, stringValue(approval.workspaceId), ["owner", "admin", "editor"]);
  await ref.set({ status: "cancelled", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await writeActivity(actor.db, {
    workspaceId: stringValue(approval.workspaceId),
    projectId: stringValue(approval.projectId),
    actorId: actor.uid,
    actorName: actor.name,
    actorEmail: actor.email,
    action: "approval_cancelled",
    targetType: stringValue(approval.targetType),
    targetId: stringValue(approval.targetId),
    targetTitle: stringValue(approval.targetTitle),
    description: `${actor.name} cancelled an approval request.`
  });
  return { approvalId };
}
