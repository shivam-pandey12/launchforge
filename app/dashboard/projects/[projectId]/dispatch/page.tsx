import type { Metadata } from "next";
import { ProjectDispatchClient } from "@/components/dispatch/project-dispatch-client";

export const metadata: Metadata = {
  title: "Dispatch"
};

export default async function ProjectDispatchPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectDispatchClient projectId={projectId} />;
}
