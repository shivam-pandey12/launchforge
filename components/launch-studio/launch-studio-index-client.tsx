"use client";

import Link from "next/link";
import { ArrowRight, Download, FolderPlus, ImageIcon, Palette, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import { formatFirestoreDate } from "@/lib/date";
import { activeFormatPresets } from "@/lib/launch-studio/formats";
import { launchTemplates } from "@/lib/launch-studio/templates";

export function LaunchStudioIndexClient() {
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries: captionSummaries } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries, loading: designsLoading, error: designsError } = useLaunchDesignSummaries(projects);
  const loading = projectsLoading || (projects.length > 0 && designsLoading);
  const totalSaved = projects.reduce((total, project) => total + (designSummaries[project.id]?.savedCount || 0), 0);
  const totalExports = projects.reduce((total, project) => total + (designSummaries[project.id]?.exportedCount || 0), 0);
  const projectsUsingStudio = projects.filter((project) => (designSummaries[project.id]?.savedCount || 0) > 0).length;
  const recentDesigns = projects
    .map((project) => {
      const latestDesign = designSummaries[project.id]?.latestDesign;
      return latestDesign ? { project, design: latestDesign } : null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.design.updatedAt || a?.design.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.design.updatedAt || b?.design.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })
    .slice(0, 4);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Template-based visuals"
        title="Launch Studio"
        description="Create, save, duplicate, and export launch graphics from project data, Brand Vault values, and saved captions. No AI is used."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      {projectsError ? <Alert variant="error">{projectsError}</Alert> : null}
      {designsError ? <Alert variant="error">{designsError}</Alert> : null}

      {projects.length === 0 && !projectsLoading ? (
        <EmptyState
          icon={FolderPlus}
          title="Create a project before designing launch assets"
          description="Launch Studio needs a project so designs can use the project name, tagline, Brand Vault colors, and saved captions."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Saved designs" value={loading ? "..." : String(totalSaved)} icon={ImageIcon} />
            <StatCard label="PNG exports" value={loading ? "..." : String(totalExports)} icon={Download} />
            <StatCard label="Projects using Studio" value={loading ? "..." : String(projectsUsingStudio)} icon={Sparkles} />
          </section>

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <section className="grid gap-4 lg:grid-cols-2">
              {projects.map((project) => {
                const profile = brandProfiles[project.id];
                const captionSummary = captionSummaries[project.id];
                const designSummary = designSummaries[project.id];
                return (
                  <Card key={project.id} className="p-6 hover:-translate-y-1 hover:bg-white/72">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="soft">{project.projectType}</Badge>
                          <Badge variant={profile ? "gold" : "outline"}>{profile ? profile.visualStyle : "No Brand Vault"}</Badge>
                          <Badge variant={(captionSummary?.savedCount || 0) > 0 ? "soft" : "outline"}>
                            {captionSummary?.savedCount || 0} captions
                          </Badge>
                        </div>
                        <h2 className="mt-4 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
                          {project.projectName}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                          {profile?.defaultCta || "Set up Brand Vault for reusable colors, logo, CTA, and visual style."}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Designs</p>
                        <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
                          {designSummary?.savedCount || 0}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        {designSummary?.exportedCount || 0} PNG exports
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        {profile?.screenshots.length || 0} brand assets
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/projects/${project.id}/launch-studio`}
                      className="premium-focus mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
                    >
                      Open Launch Studio
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Card>
                );
              })}
            </section>
          )}

          <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
            <Card className="p-6">
              <Badge>Formats</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Export-ready canvas presets</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {activeFormatPresets.map((format) => (
                  <div key={format.format} className="rounded-[1.1rem] border border-[var(--border)] bg-white/45 p-4">
                    <Palette className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                    <p className="mt-4 font-semibold text-[var(--foreground)]">{format.format}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{format.width} x {format.height}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6">
              <Badge variant="soft">Template packs</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Premium template system</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {launchTemplates.map((template) => (
                  <div key={template.templateKey} className="rounded-[1.1rem] border border-[var(--border)] bg-white/45 p-4">
                    <div className="h-20 rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[linear-gradient(135deg,rgba(255,248,236,0.88),rgba(236,215,163,0.25))]" />
                    <p className="mt-4 font-semibold text-[var(--foreground)]">{template.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{template.description}</p>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {recentDesigns.length ? (
            <Card className="p-6">
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Recently saved designs</h2>
              <div className="mt-5 grid gap-3">
                {recentDesigns.map((item) => item ? (
                  <Link
                    key={item.design.id}
                    href={`/dashboard/projects/${item.project.id}/launch-studio`}
                    className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">{item.design.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.project.projectName}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="soft">{item.design.format}</Badge>
                        <Badge variant="outline">{item.design.exportedCount} exports</Badge>
                        <Badge variant="outline">{formatFirestoreDate(item.design.updatedAt, "recently")}</Badge>
                      </div>
                    </div>
                  </Link>
                ) : null)}
              </div>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}
