import type { Metadata } from "next";
import { ProjectLaunchStudioClient } from "@/components/launch-studio/project-launch-studio-client";

export const metadata: Metadata = {
  title: "Project Launch Studio"
};

export default async function ProjectLaunchStudioPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectLaunchStudioClient projectId={projectId} />;
}
