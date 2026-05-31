"use client";

import { useEffect, useMemo, useState } from "react";
import {
  subscribeProjectActivity,
  subscribeProjectApprovals,
  subscribeProjectComments,
  subscribeProjectReviews
} from "@/lib/collaboration/firestore";
import type { ActivityLog, ApprovalRecord, ClientReviewLink, CollaborationComment } from "@/lib/collaboration/types";
import type { LaunchProject } from "@/types/project";

export function useProjectCollaboration(project: LaunchProject | null) {
  const [comments, setComments] = useState<CollaborationComment[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [reviews, setReviews] = useState<ClientReviewLink[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;
    return subscribeProjectComments(project.id, setComments, setError);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    return subscribeProjectApprovals(project.id, setApprovals, setError);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    return subscribeProjectReviews(project.id, setReviews, setError);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    return subscribeProjectActivity(project.id, setActivity, setError);
  }, [project]);

  const summary = useMemo(() => {
    const openComments = comments.filter((comment) => comment.status === "open").length;
    const pendingApprovals = approvals.filter((approval) => approval.status === "pending").length;
    const activeReviews = reviews.filter((review) => review.status === "active").length;
    const latestActivity = [...activity].sort((a, b) => (b.createdAt?.toDate().getTime() || 0) - (a.createdAt?.toDate().getTime() || 0))[0] || null;
    return { openComments, pendingApprovals, activeReviews, latestActivity };
  }, [activity, approvals, comments, reviews]);

  return { comments, approvals, reviews, activity, summary, error };
}
