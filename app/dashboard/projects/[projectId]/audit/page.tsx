import type { Metadata } from "next";
import { ProjectAuditClient } from "@/components/audits/project-audit-client";

export const metadata: Metadata = {
  title: "Website Audit"
};

export default async function ProjectAuditPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectAuditClient projectId={projectId} />;
}
