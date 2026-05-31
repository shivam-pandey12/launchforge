"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ExternalLink, Globe2, MousePointerClick, RadioTower, Share2, TrendingUp } from "lucide-react";
import { AnalyticsBreakdown, AnalyticsLineChart, AnalyticsMetric, AnalyticsRangeFilter, RatePill } from "@/components/analytics/analytics-primitives";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useProjectAnalytics } from "@/hooks/use-analytics-summaries";
import { useProject } from "@/hooks/use-projects";
import type { AnalyticsRange } from "@/lib/analytics/types";
import { mergeCounterMaps, projectAnalyticsRecommendations, postRowsTotal } from "@/lib/analytics/summary";
import { publicPath, publicPostPath } from "@/lib/dispatch/utils";
import { formatFirestoreDate } from "@/lib/date";

export function ProjectAnalyticsClient({ projectId }: { projectId: string }) {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const { project, loading, error } = useProject(projectId);
  const analytics = useProjectAnalytics(project, range);
  const record = analytics.record;
  const recommendations = record ? projectAnalyticsRecommendations(record) : [];
  const sourceCounts = record ? mergeCounterMaps(record.daily.map((row) => row.sourceCounts)) : {};
  const deviceCounts = record ? mergeCounterMaps(record.daily.map((row) => row.deviceCounts)) : {};
  const browserCounts = record ? mergeCounterMaps(record.daily.map((row) => row.browserCounts)) : {};

  if (loading) {
    return <LoadingState title="Loading analytics" description="Opening this project's public engagement data." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  if (analytics.error) {
    return <Alert variant="error">{analytics.error}</Alert>;
  }

  if (!record || analytics.loading) {
    return <LoadingState title="Preparing analytics" description="Loading public page rollups and post activity." />;
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · public engagement`}
        title={`${project.projectName} analytics`}
        description="Track Dispatch page engagement separately from private Launch Health and readiness scoring."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to overview
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/dispatch`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <RadioTower className="h-4 w-4" aria-hidden="true" />
          Open Dispatch
        </Link>
        {record.publicPage?.isPublic ? (
          <Link
            href={publicPath(record.publicPage.publicSlug)}
            target="_blank"
            className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Public page
          </Link>
        ) : null}
      </div>

      {!record.publicPage?.isPublic ? (
        <EmptyState
          icon={Globe2}
          title="No public page analytics yet"
          description="Enable this project's Dispatch public page, then open/share the public page or updates. Views, CTA clicks, shares, and copy-link events will appear after those public actions happen."
          ctaLabel="Open Dispatch"
          ctaHref={`/dashboard/projects/${project.id}/dispatch`}
        />
      ) : (
        <>
          <Card className="border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.94)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="gold">Analytics</Badge>
                  <Badge variant="gold">{range === "all" ? "All time" : range}</Badge>
                  <RatePill label="CTA" value={record.totals.ctaRate} />
                  <RatePill label="Share" value={record.totals.shareRate} />
                </div>
                <h2 className="mt-5 font-display text-5xl font-semibold text-[var(--foreground)]">
                  {record.totals.totalViews} total public views
                </h2>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {record.publicPage.publicTitle} is collecting privacy-safe aggregate engagement from public Dispatch routes.
                </p>
              </div>
              <AnalyticsRangeFilter value={range} onChange={setRange} />
            </div>
          </Card>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <AnalyticsMetric label="Launch views" value={String(record.totals.launchViews)} hint="Main public page." />
            <AnalyticsMetric label="Updates views" value={String(record.totals.updatesViews)} hint="Timeline visits." />
            <AnalyticsMetric label="Post views" value={String(record.totals.postViews)} hint="Update post reads." />
            <AnalyticsMetric label="CTA clicks" value={String(record.totals.ctaClicks)} hint={`${record.totals.ctaRate}% of views.`} />
            <AnalyticsMetric label="Shares/copies" value={String(record.totals.shareActions)} hint={`${record.totals.shareRate}% of views.`} />
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <AnalyticsLineChart series={record.series} />
            <Card className="p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Engagement funnel</p>
              <div className="mt-5 grid gap-3">
                {[
                  { label: "Launch views", value: record.totals.launchViews, Icon: TrendingUp },
                  { label: "Updates views", value: record.totals.updatesViews, Icon: RadioTower },
                  { label: "Post views", value: record.totals.postViews, Icon: Globe2 },
                  { label: "CTA clicks", value: record.totals.ctaClicks, Icon: MousePointerClick },
                  { label: "Shares/copies", value: record.totals.shareActions, Icon: Share2 }
                ].map(({ label, value, Icon }) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
                      <span className="font-semibold text-[var(--foreground)]">{label}</span>
                    </div>
                    <span className="font-display text-2xl font-semibold text-[var(--foreground)]">{value}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <section className="grid gap-5 lg:grid-cols-3">
            <AnalyticsBreakdown title="Sources" counts={sourceCounts} />
            <AnalyticsBreakdown title="Devices" counts={deviceCounts} />
            <AnalyticsBreakdown title="Browsers" counts={browserCounts} />
          </section>

          <Card className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Update post performance</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">Published posts</h2>
              </div>
              <Badge variant="soft">{record.posts.length} posts</Badge>
            </div>
            <div className="mt-5 grid gap-3">
              {record.posts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-6 text-sm text-[var(--muted)]">
                  Publish an update post, then open or share its public URL to track post-level views and shares.
                </p>
              ) : (
                record.posts.map((post) => {
                  const totals = postRowsTotal(record.postDaily[post.slug] || []);
                  return (
                    <Link
                      key={post.slug}
                      href={publicPostPath(record.publicPage!.publicSlug, post.slug)}
                      target="_blank"
                      className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="font-semibold text-[var(--foreground)]">{post.title}</p>
                          <p className="mt-1 text-sm text-[var(--muted)]">{post.updateType} · {formatFirestoreDate(post.publishedAt, "recently")}</p>
                        </div>
                        <span className="text-sm font-semibold text-[var(--gold-deep)]">{totals.views} views · {totals.shares} shares</span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </Card>

          <Card className="p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Rule-based recommendations</p>
            <div className="mt-5 grid gap-3 lg:grid-cols-2">
              {recommendations.map((recommendation) => (
                <div key={recommendation} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                  <p className="font-semibold text-[var(--foreground)]">{recommendation}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
