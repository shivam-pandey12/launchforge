"use client";

import Link from "next/link";
import { ArrowRight, Clipboard, FileText, FolderPlus, Sparkles } from "lucide-react";
import { CaptionPlatformBadge, CaptionToneBadge } from "@/components/captions/caption-platform-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import { formatFirestoreDate } from "@/lib/date";

export function CaptionsIndexClient() {
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries, loading: captionsLoading, error: captionsError } = useProjectCaptionSummaries(projects);
  const loading = projectsLoading || (projects.length > 0 && captionsLoading);
  const totalSaved = projects.reduce((total, project) => total + (summaries[project.id]?.savedCount || 0), 0);
  const totalCopied = projects.reduce((total, project) => total + (summaries[project.id]?.copiedCount || 0), 0);
  const projectsUsingCaptions = projects.filter((project) => (summaries[project.id]?.savedCount || 0) > 0).length;
  const recentCaptions = projects
    .map((project) => {
      const latestCaption = summaries[project.id]?.latestCaption;
      return latestCaption ? { project, caption: latestCaption } : null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.caption.updatedAt || a?.caption.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.caption.updatedAt || b?.caption.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })
    .slice(0, 4);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Template-based copy"
        title="Caption Studio"
        description="Generate, edit, save, and copy deterministic launch captions using project data and Brand Vault values. No AI is used."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      {projectsError ? <Alert variant="error">{projectsError}</Alert> : null}
      {captionsError ? <Alert variant="error">{captionsError}</Alert> : null}

      {projects.length === 0 && !projectsLoading ? (
        <EmptyState
          icon={FolderPlus}
          title="Create a project before generating captions"
          description="Caption Studio needs a launch project so templates can use project name, tagline, link, and Brand Vault values."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Saved captions" value={loading ? "..." : String(totalSaved)} icon={FileText} />
            <StatCard label="Copies made" value={loading ? "..." : String(totalCopied)} icon={Clipboard} />
            <StatCard label="Projects using captions" value={loading ? "..." : String(projectsUsingCaptions)} icon={Sparkles} />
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
                const summary = summaries[project.id];
                return (
                  <Card key={project.id} className="p-6 hover:-translate-y-1 hover:bg-white/72">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="soft">{project.projectType}</Badge>
                          <Badge variant={profile ? "gold" : "outline"}>
                            {profile ? `${profile.brandTone} tone` : "Project defaults"}
                          </Badge>
                        </div>
                        <h2 className="mt-4 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
                          {project.projectName}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                          {profile?.defaultCta || "Set up Brand Vault for reusable CTAs, hashtags, and tone."}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Saved</p>
                        <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
                          {summary?.savedCount || 0}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        {summary?.copiedCount || 0} copies
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        {profile?.defaultHashtags.length || 0} brand hashtags
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/projects/${project.id}/captions`}
                      className="premium-focus mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
                    >
                      Open Caption Studio
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Card>
                );
              })}
            </section>
          )}

          {recentCaptions.length ? (
            <Card className="p-6">
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Recently saved captions</h2>
              <div className="mt-5 grid gap-3">
                {recentCaptions.map((item) => item ? (
                  <Link
                    key={item.caption.id}
                    href={`/dashboard/projects/${item.project.id}/captions`}
                    className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">{item.caption.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.project.projectName}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <CaptionPlatformBadge platform={item.caption.platform} />
                        <CaptionToneBadge tone={item.caption.tone} />
                        <Badge variant="outline">{formatFirestoreDate(item.caption.updatedAt, "recently")}</Badge>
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

