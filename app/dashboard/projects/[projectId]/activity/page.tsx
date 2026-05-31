import { ProjectActivityClient } from "@/components/collaboration/project-activity-client";

export default async function ProjectActivityPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectActivityClient projectId={projectId} />;
}
