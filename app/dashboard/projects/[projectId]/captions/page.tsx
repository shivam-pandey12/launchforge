import type { Metadata } from "next";
import { CaptionStudioClient } from "@/components/captions/caption-studio-client";

export const metadata: Metadata = {
  title: "Project Caption Studio"
};

export default async function ProjectCaptionsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <CaptionStudioClient projectId={projectId} />;
}

