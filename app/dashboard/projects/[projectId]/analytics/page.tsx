import type { Metadata } from "next";
import { ProjectAnalyticsClient } from "@/components/analytics/project-analytics-client";

export const metadata: Metadata = {
  title: "Project Analytics"
};

export default async function ProjectAnalyticsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectAnalyticsClient projectId={projectId} />;
}
