"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, FileEdit, FolderPlus, Globe2, RadioTower } from "lucide-react";
import { CopyPublicLinkButton } from "@/components/dispatch/copy-public-link-button";
import { DispatchStatusBadge } from "@/components/dispatch/dispatch-status-badge";
import { PublicStatsCard } from "@/components/public-launch/public-stats-card";
import { SeoStatusCard } from "@/components/public-launch/seo-status-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import { publicPath } from "@/lib/dispatch/utils";
import { formatFirestoreDate } from "@/lib/date";

export function DispatchIndexClient() {
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries, loading: dispatchLoading, error: dispatchError } = useDispatchSummaries(projects);
  const loading = projectsLoading || (projects.length > 0 && dispatchLoading);
  const publicProjects = projects.filter((project) => summaries[project.id]?.settings?.isPublic).length;
  const publishedPosts = projects.reduce((total, project) => total + (summaries[project.id]?.publishedCount || 0), 0);
  const draftPosts = projects.reduce((total, project) => total + (summaries[project.id]?.draftCount || 0), 0);
  const publicViews = projects.reduce((total, project) => {
    const page = summaries[project.id]?.publicPage;
    return total + (page ? page.viewCount + page.updatesViewCount : 0);
  }, 0);
  const recentPosts = projects
    .map((project) => {
      const latestPost = summaries[project.id]?.latestPost;
      return latestPost ? { project, post: latestPost } : null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.post.updatedAt || a?.post.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.post.updatedAt || b?.post.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })
    .slice(0, 4);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Public launch updates"
        title="Dispatch"
        description="Create private drafts, publish public update timelines, and share polished launch pages backed by public-safe mirror documents."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      {projectsError ? <Alert variant="error">{projectsError}</Alert> : null}
      {dispatchError ? <Alert variant="error">{dispatchError}</Alert> : null}

      {projects.length === 0 && !projectsLoading ? (
        <EmptyState
          icon={FolderPlus}
          title="Create a project before publishing Dispatch updates"
          description="Dispatch needs a project before you can create public launch pages and update posts."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Public projects" value={loading ? "..." : String(publicProjects)} icon={Globe2} />
            <StatCard label="Published posts" value={loading ? "..." : String(publishedPosts)} icon={RadioTower} />
            <StatCard label="Draft posts" value={loading ? "..." : String(draftPosts)} icon={FileEdit} />
            <StatCard label="Public views" value={loading ? "..." : String(publicViews)} icon={BarChart3} />
          </section>

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <section className="grid gap-4 lg:grid-cols-2">
              {projects.map((project) => {
                const summary = summaries[project.id];
                const settings = summary?.settings;
                const publicPage = summary?.publicPage;
                const brandProfile = brandProfiles[project.id];
                return (
                  <Card key={project.id} className="p-6 hover:-translate-y-1 hover:bg-white/72">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="soft">{project.projectType}</Badge>
                          <Badge variant={settings?.isPublic ? "gold" : "outline"}>
                            {settings?.isPublic ? "Public" : "Private"}
                          </Badge>
                          <Badge variant={brandProfile ? "soft" : "outline"}>
                            {brandProfile ? "Brand powered" : "Project defaults"}
                          </Badge>
                        </div>
                        <h2 className="mt-4 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
                          {project.projectName}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                          {settings?.publicTagline || project.tagline || "Set up a public launch page and update timeline."}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Published</p>
                        <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
                          {summary?.publishedCount || 0}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        {summary?.draftCount || 0} drafts
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
                        Last update {formatFirestoreDate(summary?.latestPost?.updatedAt || null, "not yet")}
                      </div>
                    </div>
                    {settings?.isPublic ? (
                      <div className="mt-4 grid gap-3 lg:grid-cols-2">
                        <SeoStatusCard page={publicPage || settings} publishedPostCount={summary?.publishedCount || 0} title="SEO readiness" />
                        <PublicStatsCard
                          views={publicPage?.viewCount || 0}
                          updatesViews={publicPage?.updatesViewCount || 0}
                          shares={publicPage?.shareCount || 0}
                          ctaClicks={publicPage?.ctaClickCount || 0}
                        />
                      </div>
                    ) : null}
                    {summary?.latestPost ? (
                      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                        <div className="flex flex-wrap gap-2">
                          <DispatchStatusBadge status={summary.latestPost.status} />
                          <Badge variant="outline">{summary.latestPost.updateType}</Badge>
                        </div>
                        <p className="mt-3 font-semibold text-[var(--foreground)]">{summary.latestPost.title}</p>
                      </div>
                    ) : null}
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link
                        href={`/dashboard/projects/${project.id}/dispatch`}
                        className="premium-focus inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
                      >
                        Open Dispatch
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href={`/dashboard/projects/${project.id}/analytics`}
                        className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
                      >
                        Analytics
                      </Link>
                      {settings?.isPublic ? <CopyPublicLinkButton path={publicPath(settings.publicSlug)} /> : null}
                    </div>
                  </Card>
                );
              })}
            </section>
          )}

          {recentPosts.length ? (
            <Card className="p-6">
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Recent Dispatch posts</h2>
              <div className="mt-5 grid gap-3">
                {recentPosts.map((item) => item ? (
                  <Link
                    key={item.post.id}
                    href={`/dashboard/projects/${item.project.id}/dispatch`}
                    className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-[var(--foreground)]">{item.post.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.project.projectName}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <DispatchStatusBadge status={item.post.status} />
                        <Badge variant="outline">{formatFirestoreDate(item.post.updatedAt, "recently")}</Badge>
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
