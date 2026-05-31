"use client";

import type { User } from "firebase/auth";
import type { ApprovalStatus, ReviewAccessLevel, ReviewItemRef, WorkspaceRole } from "@/lib/collaboration/types";

type ApiResponse<T> = {
  ok?: boolean;
  data?: T;
  error?: string;
  errorMessage?: string;
};

async function authedRequest<T>(user: User | null, path: string, body: Record<string, unknown>) {
  if (!user) throw new Error("Please sign in before using collaboration tools.");
  const token = await user.getIdToken();
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`
    },
    body: JSON.stringify(body)
  });
  const data = (await response.json().catch(() => ({}))) as ApiResponse<T>;
  if (!response.ok || data.ok === false) {
    throw new Error(data.errorMessage || data.error || "Collaboration action failed.");
  }
  return data.data as T;
}

export function ensureDefaultWorkspace(user: User | null) {
  return authedRequest<{ workspaceId: string }>(user, "/api/workspaces/ensure-default", {});
}

export function inviteWorkspaceMember(user: User | null, input: { workspaceId: string; email: string; role: WorkspaceRole }) {
  return authedRequest<{ invitationId: string; inviteLink: string }>(user, "/api/team/invite", input);
}

export function acceptWorkspaceInvitation(user: User | null, token: string) {
  return authedRequest<{ workspaceId: string }>(user, `/api/team/invitations/${encodeURIComponent(token)}/accept`, {});
}

export function updateWorkspaceMemberRole(user: User | null, input: { workspaceId: string; memberId: string; role: WorkspaceRole }) {
  return authedRequest<{ memberId: string }>(user, `/api/team/members/${encodeURIComponent(input.memberId)}/update-role`, input);
}

export function removeWorkspaceMember(user: User | null, input: { workspaceId: string; memberId: string }) {
  return authedRequest<{ memberId: string }>(user, `/api/team/members/${encodeURIComponent(input.memberId)}/remove`, input);
}

export function saveWorkspaceSettings(user: User | null, input: { workspaceId: string; name: string; description: string }) {
  return authedRequest<{ workspaceId: string }>(user, "/api/workspaces/settings", input);
}

export function archiveWorkspace(user: User | null, workspaceId: string) {
  return authedRequest<{ workspaceId: string }>(user, "/api/workspaces/archive", { workspaceId });
}

export function createReviewLink(user: User | null, input: {
  projectId: string;
  title: string;
  description: string;
  accessLevel: ReviewAccessLevel;
  expiresAt: string;
  items: ReviewItemRef[];
}) {
  return authedRequest<{ reviewId: string; reviewLink: string }>(user, "/api/reviews/create", input);
}

export function disableReviewLink(user: User | null, reviewId: string) {
  return authedRequest<{ reviewId: string }>(user, `/api/reviews/${encodeURIComponent(reviewId)}/disable`, {});
}

export function requestApproval(user: User | null, input: {
  projectId: string;
  targetType: "caption" | "launchDesign" | "dispatchPost";
  targetId: string;
  targetTitle: string;
  reviewerEmail: string;
}) {
  return authedRequest<{ approvalId: string }>(user, "/api/approvals/request", input);
}

export function addDashboardComment(user: User | null, input: {
  projectId: string;
  targetType: ReviewItemRef["type"];
  targetId: string;
  targetTitle: string;
  body: string;
}) {
  return authedRequest<{ commentId: string }>(user, "/api/comments/create", input);
}

export function resolveDashboardComment(user: User | null, commentId: string) {
  return authedRequest<{ commentId: string }>(user, `/api/comments/${encodeURIComponent(commentId)}/resolve`, {});
}

export function decideApproval(user: User | null, approvalId: string, input: { status: ApprovalStatus; decisionNote: string }) {
  return authedRequest<{ approvalId: string }>(user, `/api/approvals/${encodeURIComponent(approvalId)}/decision`, input);
}

export function cancelApproval(user: User | null, approvalId: string) {
  return authedRequest<{ approvalId: string }>(user, `/api/approvals/${encodeURIComponent(approvalId)}/cancel`, {});
}
