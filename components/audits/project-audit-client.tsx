"use client";

import Link from "next/link";
import { ArrowLeft, FileBarChart2, Globe2, HeartPulse, Radar } from "lucide-react";
import { AuditCheckCard } from "@/components/audits/audit-check-card";
import { AuditHistory } from "@/components/audits/audit-history";
import { AuditIssuesList } from "@/components/audits/audit-issues-list";
import { AuditRecommendations } from "@/components/audits/audit-recommendations";
import { AuditScoreCard } from "@/components/audits/audit-score-card";
import { RunAuditPanel } from "@/components/audits/run-audit-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useProjectAudits } from "@/hooks/use-project-audits";
import { useProject } from "@/hooks/use-projects";
import { checkWeights } from "@/lib/audits/types";
import { formatFirestoreDate } from "@/lib/date";

export function ProjectAuditClient({ projectId }: { projectId: string }) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const { audits, latestAudit, loading: auditsLoading, error: auditsError, running, runMessage, runAudit } = useProjectAudits(project);

  const checks = latestAudit
    ? Object.keys(checkWeights).map((key) => latestAudit.checks[key as keyof typeof latestAudit.checks])
    : [];

  if (projectLoading) {
    return <LoadingState title="Opening website audit" description="Loading the selected project." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Globe2}
        title="Project not found"
        description="This audit page is not available to your account, or the project was archived."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Auto Website Audit`}
        title={`${project.projectName} website audit`}
        description="Check public launch signals like metadata, social previews, mobile setup, legal pages, and limited internal links."
        ctaLabel="Back to overview"
        ctaHref={`/dashboard/projects/${project.id}/overview`}
      />

      <RunAuditPanel project={project} running={running} runMessage={runMessage} onRun={runAudit} />
      {auditsError ? <Alert variant="error">{auditsError}</Alert> : null}

      {auditsLoading ? (
        <LoadingState title="Loading audit history" description="Reading stored website audits." />
      ) : latestAudit ? (
        <>
          <AuditScoreCard audit={latestAudit} project={project} />
          <Card className="p-6">
            <Badge variant="soft">Evidence</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Safe audit evidence</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {[
                ["Final URL", latestAudit.technical.finalUrl || latestAudit.normalizedUrl],
                ["Response time", `${latestAudit.technical.responseTimeMs}ms`],
                ["Meta description", `${latestAudit.technical.metaDescriptionLength} characters`],
                ["Image alt coverage", `${latestAudit.technical.imageAltCoverage}%`],
                ["Internal links checked", String(latestAudit.technical.checkedLinksCount)],
                ["Broken links", String(latestAudit.technical.brokenLinksCount)],
                ["robots.txt", latestAudit.technical.robotsStatus ? `HTTP ${latestAudit.technical.robotsStatus}` : "Not found"],
                ["sitemap.xml", latestAudit.technical.sitemapStatus ? `HTTP ${latestAudit.technical.sitemapStatus}` : "Not found"]
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
                  <p className="mt-2 break-words text-sm font-semibold text-[var(--foreground)]">{value}</p>
                </div>
              ))}
            </div>
            {latestAudit.technical.brokenLinks.length ? (
              <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <p className="text-sm font-semibold text-[var(--foreground)]">First broken links found</p>
                <ul className="mt-3 grid gap-2 text-xs leading-5 text-[var(--muted)]">
                  {latestAudit.technical.brokenLinks.map((href) => (
                    <li key={href} className="break-all">{href}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>

          <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
            <AuditIssuesList issues={latestAudit.issues} />
            <AuditRecommendations recommendations={latestAudit.recommendations} />
          </section>

          <Card className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Badge variant="soft">Checks</Badge>
                <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
                  Public website signals
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Latest scan completed {formatFirestoreDate(latestAudit.completedAt || latestAudit.startedAt, "recently")}.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/projects/${project.id}/launch-radar`}
                  className="premium-focus inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
                >
                  <Radar className="h-4 w-4" aria-hidden="true" />
                  Launch Radar
                </Link>
                <Link
                  href={`/dashboard/projects/${project.id}/report`}
                  className="premium-focus inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
                >
                  <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
                  Report
                </Link>
                <Link
                  href={`/dashboard/projects/${project.id}/health`}
                  className="premium-focus inline-flex h-10 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
                >
                  <HeartPulse className="h-4 w-4" aria-hidden="true" />
                  Health
                </Link>
              </div>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {checks.map((check) => (
                <AuditCheckCard key={check.key} check={check} />
              ))}
            </div>
          </Card>

          <AuditHistory audits={audits} />
        </>
      ) : (
        <EmptyState
          icon={Globe2}
          title="No website audit yet"
          description="Run the first audit to check public launch signals. Add a project website URL if the field is empty."
        />
      )}

      <Link
        href={`/dashboard/projects/${project.id}/overview`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to project overview
      </Link>
    </div>
  );
}
