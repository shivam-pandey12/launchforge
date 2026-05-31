import type { Metadata } from "next";
import { ProjectLaunchHealthClient } from "@/components/launch-health/project-launch-health-client";

export const metadata: Metadata = {
  title: "Launch Health"
};

export default async function ProjectLaunchHealthPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectLaunchHealthClient projectId={projectId} />;
}
