import type { Metadata } from "next";
import { ProjectBrandVaultClient } from "@/components/brand-vault/project-brand-vault-client";

export const metadata: Metadata = {
  title: "Project Brand Vault"
};

export default async function ProjectBrandVaultPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectBrandVaultClient projectId={projectId} />;
}

