import type { Metadata } from "next";
import { ProjectSettingsClient } from "@/components/projects/project-settings-client";

export const metadata: Metadata = {
  title: "Project Settings"
};

export default async function ProjectSettingsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectSettingsClient projectId={projectId} />;
}
