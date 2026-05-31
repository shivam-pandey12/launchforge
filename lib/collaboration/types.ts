import type { Timestamp } from "firebase/firestore";
import type { PlanId } from "@/lib/billing/types";

export const workspaceRoles = ["owner", "admin", "editor", "viewer", "reviewer", "client"] as const;
export const workspaceMemberStatuses = ["invited", "active", "removed", "declined"] as const;
export const projectAccessModes = ["workspace", "owner_only"] as const;
export const invitationStatuses = ["pending", "accepted", "declined", "expired", "cancelled"] as const;
export const reviewLinkStatuses = ["active", "expired", "disabled"] as const;
export const reviewAccessLevels = ["view_only", "comment", "approve"] as const;
export const reviewItemTypes = ["caption", "launchDesign", "dispatchPost", "report"] as const;
export const commentTargetTypes = ["caption", "launchDesign", "dispatchPost", "report", "brandVault", "launchRadarItem", "audit"] as const;
export const commentSources = ["dashboard", "client_review"] as const;
export const commentStatuses = ["open", "resolved", "archived"] as const;
export const approvalStatuses = ["pending", "approved", "changes_requested", "rejected", "cancelled"] as const;

export type WorkspaceRole = (typeof workspaceRoles)[number];
export type WorkspaceMemberStatus = (typeof workspaceMemberStatuses)[number];
export type ProjectAccessMode = (typeof projectAccessModes)[number];
export type InvitationStatus = (typeof invitationStatuses)[number];
export type ReviewLinkStatus = (typeof reviewLinkStatuses)[number];
export type ReviewAccessLevel = (typeof reviewAccessLevels)[number];
export type ReviewItemType = (typeof reviewItemTypes)[number];
export type CommentTargetType = (typeof commentTargetTypes)[number];
export type CommentSource = (typeof commentSources)[number];
export type CommentStatus = (typeof commentStatuses)[number];
export type ApprovalStatus = (typeof approvalStatuses)[number];

export type Workspace = {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  plan: PlanId;
  isArchived: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  archivedAt: Timestamp | null;
};

export type WorkspaceMember = {
  id: string;
  workspaceId: string;
  userId: string;
  email: string;
  name: string;
  role: WorkspaceRole;
  status: WorkspaceMemberStatus;
  invitedBy: string;
  invitedAt: Timestamp | null;
  acceptedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type WorkspaceInvitation = {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceRole;
  invitedBy: string;
  invitedByEmail: string;
  token: string;
  status: InvitationStatus;
  expiresAt: Timestamp | null;
  acceptedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type ReviewItemRef = {
  type: ReviewItemType;
  id: string;
  title: string;
};

export type ClientReviewLink = {
  id: string;
  workspaceId: string;
  projectId: string;
  ownerId: string;
  title: string;
  description: string;
  token: string;
  status: ReviewLinkStatus;
  accessLevel: ReviewAccessLevel;
  allowedItemTypes: ReviewItemType[];
  allowedItemIds: ReviewItemRef[];
  expiresAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  createdBy: string;
  approvedAt: Timestamp | null;
  rejectedAt: Timestamp | null;
};

export type CollaborationComment = {
  id: string;
  workspaceId: string;
  projectId: string;
  targetType: CommentTargetType;
  targetId: string;
  targetTitle: string;
  parentId: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  authorRole: string;
  source: CommentSource;
  body: string;
  status: CommentStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  resolvedAt: Timestamp | null;
  resolvedBy: string;
};

export type ApprovalRecord = {
  id: string;
  workspaceId: string;
  projectId: string;
  targetType: Extract<CommentTargetType, "caption" | "launchDesign" | "dispatchPost">;
  targetId: string;
  targetTitle: string;
  requestedBy: string;
  requestedAt: Timestamp | null;
  reviewerEmail: string;
  reviewerUserId: string;
  status: ApprovalStatus;
  decisionNote: string;
  decidedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type ActivityLog = {
  id: string;
  workspaceId: string;
  projectId: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  targetTitle: string;
  description: string;
  metadata: Record<string, unknown>;
  createdAt: Timestamp | null;
};

export type ReviewSnapshotItem = ReviewItemRef & {
  summary: string;
  content: string;
  metadata: Record<string, string | number | boolean>;
};
