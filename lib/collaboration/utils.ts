import { Timestamp } from "firebase/firestore";
import {
  approvalStatuses,
  commentSources,
  commentStatuses,
  commentTargetTypes,
  invitationStatuses,
  reviewAccessLevels,
  reviewItemTypes,
  reviewLinkStatuses,
  workspaceMemberStatuses,
  workspaceRoles,
  type ApprovalStatus,
  type CommentSource,
  type CommentStatus,
  type CommentTargetType,
  type InvitationStatus,
  type ReviewAccessLevel,
  type ReviewItemType,
  type ReviewLinkStatus,
  type WorkspaceMemberStatus,
  type WorkspaceRole
} from "@/lib/collaboration/types";

export function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

export function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function numberValue(value: unknown) {
  return Number(value || 0);
}

export function boolValue(value: unknown) {
  return Boolean(value);
}

export function cleanEmail(value: unknown) {
  return String(value || "").trim().toLowerCase().slice(0, 320);
}

export function cleanSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function workspaceSlugFromName(name: string, suffix = "") {
  const base = cleanSlug(name) || "workspace";
  return suffix ? `${base}-${suffix}`.slice(0, 80) : base;
}

export function safeWorkspaceRole(value: unknown): WorkspaceRole {
  return workspaceRoles.includes(value as WorkspaceRole) ? (value as WorkspaceRole) : "viewer";
}

export function safeMemberStatus(value: unknown): WorkspaceMemberStatus {
  return workspaceMemberStatuses.includes(value as WorkspaceMemberStatus) ? (value as WorkspaceMemberStatus) : "invited";
}

export function safeInvitationStatus(value: unknown): InvitationStatus {
  return invitationStatuses.includes(value as InvitationStatus) ? (value as InvitationStatus) : "pending";
}

export function safeReviewStatus(value: unknown): ReviewLinkStatus {
  return reviewLinkStatuses.includes(value as ReviewLinkStatus) ? (value as ReviewLinkStatus) : "active";
}

export function safeReviewAccess(value: unknown): ReviewAccessLevel {
  return reviewAccessLevels.includes(value as ReviewAccessLevel) ? (value as ReviewAccessLevel) : "view_only";
}

export function safeReviewItemType(value: unknown): ReviewItemType {
  return reviewItemTypes.includes(value as ReviewItemType) ? (value as ReviewItemType) : "caption";
}

export function safeCommentTargetType(value: unknown): CommentTargetType {
  return commentTargetTypes.includes(value as CommentTargetType) ? (value as CommentTargetType) : "caption";
}

export function safeCommentSource(value: unknown): CommentSource {
  return commentSources.includes(value as CommentSource) ? (value as CommentSource) : "dashboard";
}

export function safeCommentStatus(value: unknown): CommentStatus {
  return commentStatuses.includes(value as CommentStatus) ? (value as CommentStatus) : "open";
}

export function safeApprovalStatus(value: unknown): ApprovalStatus {
  return approvalStatuses.includes(value as ApprovalStatus) ? (value as ApprovalStatus) : "pending";
}

export function canManageRole(role: WorkspaceRole) {
  return role === "owner" || role === "admin";
}

export function canEditRole(role: WorkspaceRole) {
  return role === "owner" || role === "admin" || role === "editor";
}

export function canReviewRole(role: WorkspaceRole) {
  return role === "owner" || role === "admin" || role === "editor" || role === "reviewer";
}

export function canViewRole(role: WorkspaceRole) {
  return role === "owner" || role === "admin" || role === "editor" || role === "viewer" || role === "reviewer";
}

export function reviewAllowsComment(accessLevel: ReviewAccessLevel) {
  return accessLevel === "comment" || accessLevel === "approve";
}

export function reviewAllowsDecision(accessLevel: ReviewAccessLevel) {
  return accessLevel === "approve";
}

export function isExpiredTimestamp(value: Timestamp | null) {
  return Boolean(value && value.toDate().getTime() < Date.now());
}
