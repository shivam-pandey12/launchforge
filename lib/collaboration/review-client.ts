"use client";

import type { ApprovalStatus } from "@/lib/collaboration/types";

type ReviewResponse<T> = {
  ok?: boolean;
  data?: T;
  error?: string;
  errorMessage?: string;
};

export async function getClientReview(token: string) {
  const response = await fetch(`/api/reviews/${encodeURIComponent(token)}`, { cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as ReviewResponse<unknown>;
  if (!response.ok || data.ok === false) throw new Error(data.errorMessage || data.error || "Review link is unavailable.");
  return data.data;
}

export async function addReviewComment(token: string, input: {
  targetType: string;
  targetId: string;
  targetTitle: string;
  body: string;
  authorName: string;
  authorEmail: string;
}) {
  const response = await fetch(`/api/reviews/${encodeURIComponent(token)}/comment`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  const data = (await response.json().catch(() => ({}))) as ReviewResponse<{ commentId: string }>;
  if (!response.ok || data.ok === false) throw new Error(data.errorMessage || data.error || "Comment could not be saved.");
  return data.data;
}

export async function submitReviewDecision(token: string, input: {
  targetType: string;
  targetId: string;
  targetTitle: string;
  status: Extract<ApprovalStatus, "approved" | "changes_requested" | "rejected">;
  decisionNote: string;
  reviewerName: string;
  reviewerEmail: string;
}) {
  const response = await fetch(`/api/reviews/${encodeURIComponent(token)}/decision`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  const data = (await response.json().catch(() => ({}))) as ReviewResponse<{ approvalId: string }>;
  if (!response.ok || data.ok === false) throw new Error(data.errorMessage || data.error || "Decision could not be saved.");
  return data.data;
}
