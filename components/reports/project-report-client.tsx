"use client";

import Link from "next/link";
import { FileBarChart2, Globe2, HeartPulse, Radar } from "lucide-react";
import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { CategoryBreakdown, CategorySnapshot } from "@/components/reports/category-breakdown";
import { CriticalBlockersPanel } from "@/components/reports/critical-blockers-panel";
import { RecommendationCard } from "@/components/reports/recommendation-card";
import { ReportActions } from "@/components/reports/report-actions";
import { ReportScoreCard } from "@/components/reports/report-score-card";
import { ReportSnapshotPanel } from "@/components/reports/report-snapshot-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useLaunchReport } from "@/hooks/use-launch-report";

function ReadinessSectionCard({
  title,
  score,
  status,
  explanation
}: {
  title: string;
  score: number;
  status: string;
  explanation: string;
}) {
  return (
    <Card className="report-print-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge variant="soft">{status}</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
            {title}
          </h2>
        </div>
        <span className="rounded-full bg-[rgba(236,215,163,0.38)] px-4 py-2 text-sm font-semibold text-[var(--gold-deep)]">
          {score}%
        </span>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{explanation}</p>
      <div className="mt-4 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${score}%` }} />
      </div>
    </Card>
  );
}

export function ProjectReportClient({ projectId }: { projectId: string }) {
  const { project, report, loading, error, checklistGenerated } = useLaunchReport(projectId);

  if (loading) {
    return <LoadingState title="Generating report" description="Reading project and Launch Radar checklist data." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={FileBarChart2}
        title="Project not found"
        description="This report is not available to your account, or the project was archived."
        ctaLabel="Back to reports"
        ctaHref="/dashboard/reports"
      />
    );
  }

  if (!checklistGenerated || !report) {
    return (
      <EmptyState
        icon={Radar}
        title="Generate Launch Radar first"
        description="Your report is powered by checklist progress. Generate a checklist before viewing advanced readiness insights."
        ctaLabel="Open Launch Radar"
        ctaHref={`/dashboard/projects/${project.id}/launch-radar`}
      />
    );
  }

  return (
    <div className="report-page grid gap-6">
      <PageHeader
        eyebrow={`${report.projectType} · ${report.projectStatus}`}
        title={`${report.projectName} readiness report`}
        description={`Generated ${report.generatedAt.toLocaleString()} from manual Launch Radar checklist progress.`}
      />

      <ReportActions report={report} />
      <ReportScoreCard report={report} />
      <ReportSnapshotPanel project={project} report={report} />

      <Card className="report-print-card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Auto Website Audit</Badge>
              <AuditStatusBadge status={project.latestAuditStatus} />
              <AuditLevelBadge level={project.latestAuditLevel} />
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">
              {project.latestAuditId ? `${project.latestAuditScore}/100 public website score` : "Website audit not run yet"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {project.latestAuditId
                ? `${project.latestAuditCriticalIssues} critical website issues. This is separate from manual Launch Radar readiness.`
                : "Run Auto Website Audit to add public metadata, mobile, social preview, and link checks beside this manual readiness report."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/audit`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-5 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
          >
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            Open Website Audit
          </Link>
        </div>
      </Card>

      <Card className="report-print-card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <Badge variant="gold">Launch Health Contribution</Badge>
            <h2 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">
              This report powers 30% of Launch Health
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Launch Health keeps this manual readiness score separate, then combines it with website audit, Brand Vault, captions, Launch Studio, Dispatch, and project profile completeness.
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/health`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            Open Launch Health
          </Link>
        </div>
      </Card>

      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <CriticalBlockersPanel items={report.criticalBlockers} projectId={report.projectId} />
        <Card className="report-print-card p-6">
          <Badge variant="gold">Next Best Actions</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
            What to fix next
          </h2>
          {report.nextBestActions.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              No high-priority recommendations remain. Keep polishing and preparing post-launch updates.
            </p>
          ) : (
            <div className="mt-5 grid gap-4">
              {report.nextBestActions.map((recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                  projectId={report.projectId}
                  compact
                />
              ))}
            </div>
          )}
        </Card>
      </section>

      <CategoryBreakdown categories={report.categoryScores} />

      <section className="grid gap-5 lg:grid-cols-2">
        <CategorySnapshot
          title="Strongest categories"
          categories={report.strongestCategories}
          emptyText="Complete checklist items to reveal strongest launch areas."
        />
        <CategorySnapshot
          title="Weakest categories"
          categories={report.weakestCategories}
          emptyText="Complete checklist items to reveal weakest launch areas."
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <ReadinessSectionCard {...report.launchDayReadiness} />
        <ReadinessSectionCard {...report.postLaunchReadiness} />
      </section>

      <Card className="report-print-card p-6">
        <Badge variant="soft">Full recommendations</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
          Rule-based launch recommendations
        </h2>
        {report.recommendedActions.length === 0 && report.polishOpportunities.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
            No recommendations right now. Keep monitoring launch readiness as the project changes.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {[...report.recommendedActions, ...report.polishOpportunities].map((recommendation) => (
              <RecommendationCard
                key={recommendation.id}
                recommendation={recommendation}
                projectId={report.projectId}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
