import type { Metadata } from "next";
import { ProjectOverviewClient } from "@/components/projects/project-overview-client";

export const metadata: Metadata = {
  title: "Project Overview"
};

export default async function ProjectOverviewPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectOverviewClient projectId={projectId} />;
}
