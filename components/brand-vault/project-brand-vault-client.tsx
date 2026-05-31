"use client";

import Link from "next/link";
import { ArrowLeft, Palette } from "lucide-react";
import { BrandVaultForm } from "@/components/brand-vault/brand-vault-form";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useBrandVault } from "@/hooks/use-brand-vault";
import { useProject } from "@/hooks/use-projects";

export function ProjectBrandVaultClient({ projectId }: { projectId: string }) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const { profile, loading: brandLoading, error: brandError } = useBrandVault(project);

  if (projectLoading) {
    return <LoadingState title="Opening Brand Vault" description="Loading the selected launch project." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Palette}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Brand Vault`}
        title={project.projectName}
        description="Store the reusable brand identity that powers Caption Studio now and prepares posters, Dispatch, and public launch pages for later phases."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to overview
        </Link>
        <Badge variant={profile ? "gold" : "soft"}>
          {profile ? "Saved profile" : "Default setup"}
        </Badge>
      </div>

      {brandError ? <Alert variant="error">{brandError}</Alert> : null}

      {brandLoading ? (
        <LoadingState title="Loading Brand Vault" description="Checking for an existing brand profile." />
      ) : (
        <BrandVaultForm
          key={`${project.id}-${profile?.updatedAt?.toMillis() || "default"}`}
          project={project}
          profile={profile}
        />
      )}
    </div>
  );
}
