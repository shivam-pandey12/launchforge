import type { Timestamp } from "firebase/firestore";
import type { PlanId, PlanStatus, PaymentStatus } from "@/lib/billing/types";
import type { ProjectStatus, ProjectType } from "@/types/project";
import type { TemplateAction, TemplateModule } from "@/lib/templates/types";
import type { AccountStatus, UserRole } from "@/types/user";
import type { BetaFeedbackCategory, BetaFeedbackModule, BetaFeedbackStatus } from "@/lib/beta-feedback/types";

export const adminRoles = ["owner", "admin"] as const;
export const accountStatuses = ["active", "restricted", "suspended"] as const;
export const supportStatuses = ["Open", "In Progress", "Closed", "Archived"] as const;
export const supportPriorities = ["Low", "Medium", "High"] as const;
export const moderationStatuses = ["Active", "Flagged", "Disabled", "Under Review"] as const;

export type AdminRole = (typeof adminRoles)[number];
export type SupportStatus = (typeof supportStatuses)[number];
export type SupportPriority = (typeof supportPriorities)[number];
export type ModerationStatus = (typeof moderationStatuses)[number];

export type AdminUser = {
  uid: string;
  name: string;
  email: string;
  plan: PlanId;
  planStatus: PlanStatus;
  role: UserRole;
  accountStatus: AccountStatus;
  projectCount: number;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  planExpiresAt: Timestamp | null;
  lastAdminActionAt: Timestamp | null;
  lastAdminActionBy: string;
};

export type AdminProject = {
  id: string;
  ownerId: string;
  projectName: string;
  projectType: ProjectType | string;
  status: ProjectStatus | string;
  isArchived: boolean;
  launchReadinessScore: number;
  latestAuditScore: number;
  latestAuditStatus: string;
  latestAuditCriticalIssues: number;
  adminNotes: string;
  moderationStatus: ModerationStatus;
  flaggedByAdmin: boolean;
  flaggedReason: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type AdminPayment = {
  id: string;
  userId: string;
  plan: PlanId;
  amount: number;
  currency: string;
  status: PaymentStatus;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: Timestamp | null;
  verifiedAt: Timestamp | null;
  failureReason: string;
};

export type AdminUsage = {
  id: string;
  userId: string;
  monthKey: string;
  pngExportsUsed: number;
  auditsUsed: number;
  captionsCreated: number;
  designsCreated: number;
  projectsCreated: number;
  publicPagesEnabled: number;
  updatedAt: Timestamp | null;
};

export type AdminTemplateUsage = {
  id: string;
  userId: string;
  projectId: string;
  module: TemplateModule | string;
  templateKey: string;
  action: TemplateAction | string;
  planAtUse: PlanId;
  createdAt: Timestamp | null;
};

export type PublicPageModeration = {
  publicSlug: string;
  projectId: string;
  ownerId: string;
  projectName: string;
  isPublic: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  publicUrl: string;
  publicDescription: string;
  viewCount: number;
  updatesViewCount: number;
  ctaClickCount: number;
  shareCount: number;
  moderationStatus: ModerationStatus;
  disabledByAdmin: boolean;
  disabledReason: string;
  disabledAt: Timestamp | null;
  reviewedAt: Timestamp | null;
  reviewedBy: string;
  updatedAt: Timestamp | null;
};

export type SupportMessage = {
  id: string;
  name: string;
  email: string;
  userId: string;
  subject: string;
  category: string;
  message: string;
  status: SupportStatus;
  priority: SupportPriority;
  adminNotes: string;
  assignedTo: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  resolvedAt: Timestamp | null;
};

export type AdminBetaFeedback = {
  id: string;
  userId: string;
  email: string;
  name: string;
  category: BetaFeedbackCategory | string;
  module: BetaFeedbackModule | string;
  rating: number | null;
  message: string;
  pagePath: string;
  status: BetaFeedbackStatus;
  adminNotes: string;
  userAgentCategory: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type AdminLog = {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  targetUserId: string;
  description: string;
  metadata: Record<string, unknown>;
  createdAt: Timestamp | null;
};

export type BillingEventSummary = {
  id: string;
  eventType: string;
  userId: string;
  plan: string;
  processed: boolean;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: Timestamp | null;
};
