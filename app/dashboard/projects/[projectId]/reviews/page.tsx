import { ProjectReviewsClient } from "@/components/collaboration/project-reviews-client";

export default async function ProjectReviewsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectReviewsClient projectId={projectId} />;
}
