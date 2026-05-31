"use client";

import { ActivityFeed } from "@/components/collaboration/activity-feed";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { useProjectCollaboration } from "@/hooks/use-project-collaboration";
import { useProject } from "@/hooks/use-projects";
import { Activity } from "lucide-react";

export function ProjectActivityClient({ projectId }: { projectId: string }) {
  const { project, loading, error } = useProject(projectId);
  const { activity, summary } = useProjectCollaboration(project);

  if (loading) return <LoadingState title="Opening activity" description="Loading collaboration events." />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!project) return <EmptyState icon={Activity} title="Project not found" description="This project is unavailable." />;

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Activity"
        title={`${project.projectName} activity`}
        description={`${summary.openComments} open comments · ${summary.pendingApprovals} pending approvals · ${summary.activeReviews} active review links.`}
        ctaLabel="Reviews"
        ctaHref={`/dashboard/projects/${project.id}/reviews`}
      />
      <ActivityFeed items={activity} title="Project activity log" />
    </div>
  );
}
