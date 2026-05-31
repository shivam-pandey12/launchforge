import type { Metadata } from "next";
import { ProjectLaunchRadarClient } from "@/components/checklists/project-launch-radar-client";

export const metadata: Metadata = {
  title: "Project Launch Radar"
};

export default async function ProjectLaunchRadarPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectLaunchRadarClient projectId={projectId} />;
}
