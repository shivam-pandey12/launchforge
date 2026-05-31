"use client";

import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import {
  safeApprovalStatus,
  safeCommentSource,
  safeCommentStatus,
  safeCommentTargetType,
  safeInvitationStatus,
  safeMemberStatus,
  safeReviewAccess,
  safeReviewItemType,
  safeReviewStatus,
  safeWorkspaceRole,
  stringValue,
  timestampOrNull
} from "@/lib/collaboration/utils";
import type {
  ActivityLog,
  ApprovalRecord,
  ClientReviewLink,
  CollaborationComment,
  ReviewItemRef,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember
} from "@/lib/collaboration/types";
import type { PlanId } from "@/lib/billing/types";

function planValue(value: unknown): PlanId {
  return value === "pro" || value === "studio" ? value : "free";
}

export function normalizeWorkspace(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): Workspace {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    ownerId: stringValue(data.ownerId),
    name: stringValue(data.name, "Personal workspace"),
    slug: stringValue(data.slug, snapshot.id),
    description: stringValue(data.description),
    plan: planValue(data.plan),
    isArchived: Boolean(data.isArchived),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    archivedAt: timestampOrNull(data.archivedAt)
  };
}

export function normalizeWorkspaceMember(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): WorkspaceMember {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    userId: stringValue(data.userId, snapshot.id),
    email: stringValue(data.email),
    name: stringValue(data.name, "Workspace member"),
    role: safeWorkspaceRole(data.role),
    status: safeMemberStatus(data.status),
    invitedBy: stringValue(data.invitedBy),
    invitedAt: timestampOrNull(data.invitedAt),
    acceptedAt: timestampOrNull(data.acceptedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizeInvitation(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): WorkspaceInvitation {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    email: stringValue(data.email),
    role: safeWorkspaceRole(data.role),
    invitedBy: stringValue(data.invitedBy),
    invitedByEmail: stringValue(data.invitedByEmail),
    token: stringValue(data.token),
    status: safeInvitationStatus(data.status),
    expiresAt: timestampOrNull(data.expiresAt),
    acceptedAt: timestampOrNull(data.acceptedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

function normalizeReviewItem(value: unknown): ReviewItemRef {
  const data = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    type: safeReviewItemType(data.type),
    id: stringValue(data.id),
    title: stringValue(data.title, "Review item")
  };
}

export function normalizeReviewLink(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): ClientReviewLink {
  const data = snapshot.data();
  const items = Array.isArray(data.allowedItemIds) ? data.allowedItemIds.map(normalizeReviewItem) : [];
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    ownerId: stringValue(data.ownerId),
    title: stringValue(data.title, "Client review"),
    description: stringValue(data.description),
    token: stringValue(data.token),
    status: safeReviewStatus(data.status),
    accessLevel: safeReviewAccess(data.accessLevel),
    allowedItemTypes: Array.isArray(data.allowedItemTypes) ? data.allowedItemTypes.map(safeReviewItemType) : [],
    allowedItemIds: items,
    expiresAt: timestampOrNull(data.expiresAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    createdBy: stringValue(data.createdBy),
    approvedAt: timestampOrNull(data.approvedAt),
    rejectedAt: timestampOrNull(data.rejectedAt)
  };
}

export function normalizeComment(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): CollaborationComment {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    targetType: safeCommentTargetType(data.targetType),
    targetId: stringValue(data.targetId),
    targetTitle: stringValue(data.targetTitle),
    parentId: stringValue(data.parentId),
    authorId: stringValue(data.authorId),
    authorName: stringValue(data.authorName, "Reviewer"),
    authorEmail: stringValue(data.authorEmail),
    authorRole: stringValue(data.authorRole),
    source: safeCommentSource(data.source),
    body: stringValue(data.body),
    status: safeCommentStatus(data.status),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    resolvedAt: timestampOrNull(data.resolvedAt),
    resolvedBy: stringValue(data.resolvedBy)
  };
}

export function normalizeApproval(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): ApprovalRecord {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    targetType: safeCommentTargetType(data.targetType) as ApprovalRecord["targetType"],
    targetId: stringValue(data.targetId),
    targetTitle: stringValue(data.targetTitle),
    requestedBy: stringValue(data.requestedBy),
    requestedAt: timestampOrNull(data.requestedAt),
    reviewerEmail: stringValue(data.reviewerEmail),
    reviewerUserId: stringValue(data.reviewerUserId),
    status: safeApprovalStatus(data.status),
    decisionNote: stringValue(data.decisionNote),
    decidedAt: timestampOrNull(data.decidedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizeActivity(snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): ActivityLog {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    workspaceId: stringValue(data.workspaceId),
    projectId: stringValue(data.projectId),
    actorId: stringValue(data.actorId),
    actorName: stringValue(data.actorName),
    actorEmail: stringValue(data.actorEmail),
    action: stringValue(data.action),
    targetType: stringValue(data.targetType),
    targetId: stringValue(data.targetId),
    targetTitle: stringValue(data.targetTitle),
    description: stringValue(data.description),
    metadata: data.metadata && typeof data.metadata === "object" ? data.metadata as Record<string, unknown> : {},
    createdAt: timestampOrNull(data.createdAt)
  };
}

export function subscribeWorkspaceMembers(workspaceId: string, onNext: (items: WorkspaceMember[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  return onSnapshot(collection(db, "workspaces", workspaceId, "members"), (snapshot) => onNext(snapshot.docs.map(normalizeWorkspaceMember)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeWorkspaceInvitations(workspaceId: string, onNext: (items: WorkspaceInvitation[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "workspaceInvitations"), where("workspaceId", "==", workspaceId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeInvitation)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeWorkspaceReviews(workspaceId: string, onNext: (items: ClientReviewLink[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "clientReviewLinks"), where("workspaceId", "==", workspaceId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeReviewLink)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeProjectReviews(projectId: string, onNext: (items: ClientReviewLink[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "clientReviewLinks"), where("projectId", "==", projectId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeReviewLink)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeProjectComments(projectId: string, onNext: (items: CollaborationComment[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "comments"), where("projectId", "==", projectId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeComment)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeProjectApprovals(projectId: string, onNext: (items: ApprovalRecord[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "approvals"), where("projectId", "==", projectId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeApproval)), (error) => onError(mapFirebaseError(error)));
}

export function subscribeProjectActivity(projectId: string, onNext: (items: ActivityLog[]) => void, onError: (message: string) => void) {
  const db = getFirebaseDb();
  if (!db) return () => undefined;
  const ref = query(collection(db, "activityLogs"), where("projectId", "==", projectId));
  return onSnapshot(ref, (snapshot) => onNext(snapshot.docs.map(normalizeActivity)), (error) => onError(mapFirebaseError(error)));
}

export function workspaceDoc(workspaceId: string) {
  const db = getFirebaseDb();
  return db ? doc(db, "workspaces", workspaceId) : null;
}
