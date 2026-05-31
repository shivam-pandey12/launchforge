import type { Metadata } from "next";
import { ProjectReportClient } from "@/components/reports/project-report-client";

export const metadata: Metadata = {
  title: "Launch Report"
};

export default async function ProjectReportPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectReportClient projectId={projectId} />;
}
