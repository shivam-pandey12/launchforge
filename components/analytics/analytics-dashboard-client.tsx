"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BarChart3, FolderPlus, Globe2, MousePointerClick, RadioTower, Share2, TrendingUp } from "lucide-react";
import { AnalyticsBreakdown, AnalyticsLineChart, AnalyticsMetric, AnalyticsRangeFilter, RatePill } from "@/components/analytics/analytics-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAnalyticsSummaries } from "@/hooks/use-analytics-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import type { AnalyticsRange } from "@/lib/analytics/types";

export function AnalyticsDashboardClient() {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const analytics = useAnalyticsSummaries(projects, range);
  const loading = projectsLoading || (projects.length > 0 && analytics.loading);
  const sortedRecords = [...analytics.records].sort((a, b) => b.totals.totalViews - a.totals.totalViews);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Public engagement"
        title="Analytics"
        description="Privacy-conscious Dispatch analytics for public launch pages, update timelines, share actions, and CTA performance."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <AnalyticsRangeFilter value={range} onChange={setRange} />
        <p className="text-sm text-[var(--muted)]">No IP addresses, raw user agents, or visitor identities are stored.</p>
      </div>

      {projectsError ? <Alert variant="error">{projectsError}</Alert> : null}
      {analytics.error ? <Alert variant="error">{analytics.error}</Alert> : null}

      {projects.length === 0 && !projectsLoading ? (
        <EmptyState
          icon={FolderPlus}
          title="Create a project before tracking analytics"
          description="Analytics appears after a project has a public Dispatch page."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total views" value={loading ? "..." : String(analytics.totals.totalViews)} icon={TrendingUp} hint="Launch, timeline, and post views." />
            <StatCard label="CTA clicks" value={loading ? "..." : String(analytics.totals.ctaClicks)} icon={MousePointerClick} hint={`${analytics.totals.ctaRate}% CTA rate.`} />
            <StatCard label="Shares/copies" value={loading ? "..." : String(analytics.totals.shareActions)} icon={Share2} hint={`${analytics.totals.shareRate}% share rate.`} />
            <StatCard label="Public pages" value={loading ? "..." : String(analytics.publicPageCount)} icon={Globe2} hint="Enabled Dispatch pages." />
            <StatCard label="Post views" value={loading ? "..." : String(analytics.totals.postViews)} icon={RadioTower} hint="Published update reads." />
          </section>

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : analytics.publicPageCount === 0 ? (
            <EmptyState
              icon={RadioTower}
              title="No public Dispatch pages yet"
              description="Enable a Dispatch public page, then open/share the public page or updates. Views, CTA clicks, share clicks, and copy-link actions will appear after those public events happen."
              ctaLabel="Open Dispatch"
              ctaHref={routes.dispatch}
            />
          ) : (
            <>
              <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
                <AnalyticsLineChart series={analytics.series} />
                <Card className="border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.94)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
                  <Badge variant="gold">Engagement snapshot</Badge>
                  <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
                    {analytics.totals.totalViews} public views
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    CTA and share rates are guidance-level signals from public Dispatch pages only.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <RatePill label="CTA" value={analytics.totals.ctaRate} />
                    <RatePill label="Share" value={analytics.totals.shareRate} />
                  </div>
                  <div className="mt-6 grid gap-3">
                    <AnalyticsMetric label="Launch views" value={String(analytics.totals.launchViews)} />
                    <AnalyticsMetric label="Timeline views" value={String(analytics.totals.updatesViews)} />
                  </div>
                </Card>
              </section>

              <section className="grid gap-5 lg:grid-cols-3">
                <AnalyticsBreakdown title="Traffic sources" counts={analytics.sourceCounts} />
                <AnalyticsBreakdown title="Device split" counts={analytics.deviceCounts} />
                <AnalyticsBreakdown title="Browser mix" counts={analytics.browserCounts} />
              </section>

              <Card className="p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Project performance</p>
                    <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">Public page analytics by project</h2>
                  </div>
                  <Link href={routes.dispatch} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
                    Open Dispatch
                  </Link>
                </div>
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {sortedRecords.map((record) => (
                    <Link
                      key={record.project.id}
                      href={`/dashboard/projects/${record.project.id}/analytics`}
                      className="premium-focus rounded-[1.35rem] border border-[var(--border)] bg-white/45 p-5 transition hover:-translate-y-1 hover:bg-white/75"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant={record.publicPage?.isPublic ? "gold" : "outline"}>
                              {record.publicPage?.isPublic ? "Public" : "Private"}
                            </Badge>
                            <Badge variant="soft">{record.project.projectType}</Badge>
                          </div>
                          <h3 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">{record.project.projectName}</h3>
                          <p className="mt-2 text-sm text-[var(--muted)]">
                            Top source: {record.topSource} · top device: {record.topDevice}
                          </p>
                        </div>
                        <span className="rounded-full bg-[rgba(236,215,163,0.38)] px-3 py-1 text-sm font-semibold text-[var(--gold-deep)]">
                          {record.totals.totalViews} views
                        </span>
                      </div>
                      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                        <span className="rounded-2xl border border-[var(--border)] bg-white/42 p-3">{record.totals.ctaClicks} CTA</span>
                        <span className="rounded-2xl border border-[var(--border)] bg-white/42 p-3">{record.totals.shareActions} shares</span>
                        <span className="rounded-2xl border border-[var(--border)] bg-white/42 p-3">{record.posts.length} posts</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Top update posts</p>
                    <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">Posts people are opening</h2>
                  </div>
                  <BarChart3 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                </div>
                <div className="mt-5 grid gap-3">
                  {analytics.topPosts.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-6 text-sm text-[var(--muted)]">
                      Publish Dispatch posts, open the public updates timeline, and share or copy post links to see post performance.
                    </p>
                  ) : (
                    analytics.topPosts.map((item) => (
                      <Link
                        key={`${item.project.id}-${item.post.slug}`}
                        href={`/dashboard/projects/${item.project.id}/analytics`}
                        className="premium-focus flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-[var(--foreground)]">{item.post.title}</p>
                          <p className="mt-1 text-sm text-[var(--muted)]">{item.project.projectName}</p>
                        </div>
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)]">
                          {item.views} views · {item.shares} shares
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
