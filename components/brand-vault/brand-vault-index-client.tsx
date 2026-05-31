"use client";

import { Palette } from "lucide-react";
import { ProjectBrandCard } from "@/components/brand-vault/project-brand-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";

export function BrandVaultIndexClient() {
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const { profiles, loading: profilesLoading, error: profilesError } = useBrandVaultProfiles(projects);
  const loading = projectsLoading || (projects.length > 0 && profilesLoading);
  const sortedProjects = [...projects].sort((a, b) => {
    const aProfile = profiles[a.id];
    const bProfile = profiles[b.id];
    const aTime = aProfile?.updatedAt?.toDate().getTime() || 0;
    const bTime = bProfile?.updatedAt?.toDate().getTime() || 0;

    if (aTime !== bTime) return bTime - aTime;
    if (Boolean(aProfile) !== Boolean(bProfile)) return aProfile ? -1 : 1;
    return a.projectName.localeCompare(b.projectName);
  });

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Creative memory"
        title="Brand Vault"
        description="Save reusable logos, colors, tone, social links, hashtags, taglines, and asset URLs for each launch project."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      {projectsError ? <Alert variant="error">{projectsError}</Alert> : null}
      {profilesError ? <Alert variant="error">{profilesError}</Alert> : null}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Palette}
          title="Create a project before setting up Brand Vault"
          description="Brand Vault profiles belong to projects, so create a launch project first."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {sortedProjects.map((project) => (
            <ProjectBrandCard key={project.id} project={project} profile={profiles[project.id]} />
          ))}
        </section>
      )}
    </div>
  );
}
