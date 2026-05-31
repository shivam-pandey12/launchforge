"use client";

import {
  collection,
  collectionGroup,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { mapFirebaseError, missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import {
  accountStatuses,
  moderationStatuses,
  supportPriorities,
  supportStatuses,
  type AdminLog,
  type AdminBetaFeedback,
  type AdminPayment,
  type AdminProject,
  type AdminTemplateUsage,
  type AdminUsage,
  type AdminUser,
  type BillingEventSummary,
  type ModerationStatus,
  type PublicPageModeration,
  type SupportMessage,
  type SupportPriority,
  type SupportStatus
} from "@/lib/admin/types";
import { paymentStatuses, planIds, planStatuses, type PaymentStatus, type PlanId, type PlanStatus } from "@/lib/billing/types";
import { betaFeedbackCategories, betaFeedbackModules, betaFeedbackStatuses, type BetaFeedbackStatus } from "@/lib/beta-feedback/types";
import { projectStatuses, projectTypes } from "@/lib/constants";
import { templateActions, templateModules } from "@/lib/templates/types";
import type { AccountStatus, UserRole } from "@/types/user";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function numberValue(value: unknown) {
  return Number(value || 0);
}

function safePlan(value: unknown): PlanId {
  return planIds.includes(value as PlanId) ? (value as PlanId) : "free";
}

function safePlanStatus(value: unknown): PlanStatus {
  return planStatuses.includes(value as PlanStatus) ? (value as PlanStatus) : "free";
}

function safePaymentStatus(value: unknown): PaymentStatus {
  return paymentStatuses.includes(value as PaymentStatus) ? (value as PaymentStatus) : "created";
}

function safeRole(value: unknown): UserRole {
  return value === "owner" || value === "admin" ? value : "user";
}

function safeAccountStatus(value: unknown): AccountStatus {
  return accountStatuses.includes(value as AccountStatus) ? (value as AccountStatus) : "active";
}

function safeSupportStatus(value: unknown): SupportStatus {
  return supportStatuses.includes(value as SupportStatus) ? (value as SupportStatus) : "Open";
}

function safeSupportPriority(value: unknown): SupportPriority {
  return supportPriorities.includes(value as SupportPriority) ? (value as SupportPriority) : "Medium";
}

function safeBetaFeedbackStatus(value: unknown): BetaFeedbackStatus {
  return betaFeedbackStatuses.includes(value as BetaFeedbackStatus) ? (value as BetaFeedbackStatus) : "New";
}

function safeModerationStatus(value: unknown): ModerationStatus {
  return moderationStatuses.includes(value as ModerationStatus) ? (value as ModerationStatus) : "Active";
}

export function normalizeAdminUser(snapshot: QueryDocumentSnapshot<DocumentData>): AdminUser {
  const data = snapshot.data();
  return {
    uid: stringValue(data.uid, snapshot.id),
    name: stringValue(data.name, "LaunchForge User"),
    email: stringValue(data.email),
    plan: safePlan(data.plan),
    planStatus: safePlanStatus(data.planStatus),
    role: safeRole(data.role),
    accountStatus: safeAccountStatus(data.accountStatus),
    projectCount: numberValue(data.projectCount),
    adminNotes: stringValue(data.adminNotes),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    planExpiresAt: timestampOrNull(data.planExpiresAt),
    lastAdminActionAt: timestampOrNull(data.lastAdminActionAt),
    lastAdminActionBy: stringValue(data.lastAdminActionBy)
  };
}

export function normalizeAdminProject(snapshot: QueryDocumentSnapshot<DocumentData>): AdminProject {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    ownerId: stringValue(data.ownerId),
    projectName: stringValue(data.projectName, "Untitled project"),
    projectType: projectTypes.includes(data.projectType as (typeof projectTypes)[number]) ? data.projectType : stringValue(data.projectType, "Other"),
    status: projectStatuses.includes(data.status as (typeof projectStatuses)[number]) ? data.status : stringValue(data.status, "Idea"),
    isArchived: Boolean(data.isArchived),
    launchReadinessScore: numberValue(data.launchReadinessScore),
    latestAuditScore: numberValue(data.latestAuditScore),
    latestAuditStatus: stringValue(data.latestAuditStatus),
    latestAuditCriticalIssues: numberValue(data.latestAuditCriticalIssues),
    adminNotes: stringValue(data.adminNotes),
    moderationStatus: safeModerationStatus(data.moderationStatus),
    flaggedByAdmin: Boolean(data.flaggedByAdmin),
    flaggedReason: stringValue(data.flaggedReason),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizePayment(snapshot: QueryDocumentSnapshot<DocumentData>): AdminPayment {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    userId: stringValue(data.userId),
    plan: safePlan(data.plan),
    amount: numberValue(data.amount),
    currency: stringValue(data.currency, "INR"),
    status: safePaymentStatus(data.status),
    razorpayOrderId: stringValue(data.razorpayOrderId),
    razorpayPaymentId: stringValue(data.razorpayPaymentId),
    createdAt: timestampOrNull(data.createdAt),
    verifiedAt: timestampOrNull(data.verifiedAt),
    failureReason: stringValue(data.failureReason)
  };
}

export function normalizeUsage(snapshot: QueryDocumentSnapshot<DocumentData>): AdminUsage {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    userId: stringValue(data.userId),
    monthKey: stringValue(data.monthKey, snapshot.id),
    pngExportsUsed: numberValue(data.pngExportsUsed),
    auditsUsed: numberValue(data.auditsUsed),
    captionsCreated: numberValue(data.captionsCreated),
    designsCreated: numberValue(data.designsCreated),
    projectsCreated: numberValue(data.projectsCreated),
    publicPagesEnabled: numberValue(data.publicPagesEnabled),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizeTemplateUsage(snapshot: QueryDocumentSnapshot<DocumentData>): AdminTemplateUsage {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    userId: stringValue(data.userId),
    projectId: stringValue(data.projectId),
    module: templateModules.includes(data.module) ? data.module : stringValue(data.module),
    templateKey: stringValue(data.templateKey),
    action: templateActions.includes(data.action) ? data.action : stringValue(data.action),
    planAtUse: safePlan(data.planAtUse),
    createdAt: timestampOrNull(data.createdAt)
  };
}

export function normalizePublicPage(snapshot: QueryDocumentSnapshot<DocumentData>): PublicPageModeration {
  const data = snapshot.data();
  return {
    publicSlug: stringValue(data.publicSlug, snapshot.id),
    projectId: stringValue(data.projectId),
    ownerId: stringValue(data.ownerId),
    projectName: stringValue(data.projectName),
    isPublic: Boolean(data.isPublic),
    seoTitle: stringValue(data.seoTitle),
    seoDescription: stringValue(data.seoDescription),
    ogImageUrl: stringValue(data.ogImageUrl),
    publicUrl: stringValue(data.publicUrl),
    publicDescription: stringValue(data.publicDescription),
    viewCount: numberValue(data.viewCount),
    updatesViewCount: numberValue(data.updatesViewCount),
    ctaClickCount: numberValue(data.ctaClickCount),
    shareCount: numberValue(data.shareCount),
    moderationStatus: safeModerationStatus(data.moderationStatus),
    disabledByAdmin: Boolean(data.disabledByAdmin),
    disabledReason: stringValue(data.disabledReason),
    disabledAt: timestampOrNull(data.disabledAt),
    reviewedAt: timestampOrNull(data.reviewedAt),
    reviewedBy: stringValue(data.reviewedBy),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizeSupportMessage(snapshot: QueryDocumentSnapshot<DocumentData>): SupportMessage {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: stringValue(data.name),
    email: stringValue(data.email),
    userId: stringValue(data.userId),
    subject: stringValue(data.subject),
    category: stringValue(data.category, "Product support"),
    message: stringValue(data.message),
    status: safeSupportStatus(data.status),
    priority: safeSupportPriority(data.priority),
    adminNotes: stringValue(data.adminNotes),
    assignedTo: stringValue(data.assignedTo),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    resolvedAt: timestampOrNull(data.resolvedAt)
  };
}

export function normalizeAdminBetaFeedback(snapshot: QueryDocumentSnapshot<DocumentData>): AdminBetaFeedback {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    userId: stringValue(data.userId),
    email: stringValue(data.email),
    name: stringValue(data.name),
    category: betaFeedbackCategories.includes(data.category) ? data.category : stringValue(data.category, "Other"),
    module: betaFeedbackModules.includes(data.module) ? data.module : stringValue(data.module, "Other"),
    rating: data.rating === null || data.rating === undefined ? null : numberValue(data.rating),
    message: stringValue(data.message),
    pagePath: stringValue(data.pagePath),
    status: safeBetaFeedbackStatus(data.status),
    adminNotes: stringValue(data.adminNotes),
    userAgentCategory: stringValue(data.userAgentCategory, "unknown"),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizeAdminLog(snapshot: QueryDocumentSnapshot<DocumentData>): AdminLog {
  const data = snapshot.data();
  return {
    id: stringValue(data.id, snapshot.id),
    actorUid: stringValue(data.actorUid),
    actorEmail: stringValue(data.actorEmail),
    actorRole: safeRole(data.actorRole),
    action: stringValue(data.action),
    targetType: stringValue(data.targetType),
    targetId: stringValue(data.targetId),
    targetUserId: stringValue(data.targetUserId),
    description: stringValue(data.description),
    metadata: typeof data.metadata === "object" && data.metadata !== null ? data.metadata : {},
    createdAt: timestampOrNull(data.createdAt)
  };
}

export function normalizeBillingEvent(snapshot: QueryDocumentSnapshot<DocumentData>): BillingEventSummary {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    eventType: stringValue(data.eventType),
    userId: stringValue(data.userId),
    plan: stringValue(data.plan),
    processed: Boolean(data.processed),
    razorpayOrderId: stringValue(data.razorpayOrderId),
    razorpayPaymentId: stringValue(data.razorpayPaymentId),
    createdAt: timestampOrNull(data.createdAt)
  };
}

export function subscribeAdminCollection<T>(
  name: string,
  normalize: (snapshot: QueryDocumentSnapshot<DocumentData>) => T,
  onNext: (items: T[]) => void,
  onError: (message: string) => void,
  options: { collectionGroup?: boolean; orderByField?: string; take?: number } = {}
) {
  const db = getFirebaseDb();
  if (!db) {
    onError("Firebase is not configured yet.");
    return () => undefined;
  }

  const base = options.collectionGroup ? collectionGroup(db, name) : collection(db, name);
  const constraints: QueryConstraint[] = [];
  if (options.orderByField) constraints.push(orderBy(options.orderByField, "desc"));
  constraints.push(limit(options.take || 80));
  const ref = query(base, ...constraints);
  return onSnapshot(
    ref,
    (snapshot) => onNext(snapshot.docs.map(normalize)),
    (error) => onError(mapFirebaseError(error))
  );
}

export async function createSupportMessage(values: {
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  userId?: string;
  website?: string;
}) {
  if (values.website?.trim()) return;
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();
  const ref = doc(collection(db, "supportMessages"));
  await setDoc(ref, {
    id: ref.id,
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    userId: values.userId || "",
    subject: values.subject.trim(),
    category: values.category || "Product support",
    message: values.message.trim(),
    status: "Open",
    priority: "Medium",
    adminNotes: "",
    assignedTo: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    resolvedAt: null
  });
}
