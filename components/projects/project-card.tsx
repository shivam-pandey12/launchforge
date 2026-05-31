"use client";

import Link from "next/link";
import { Archive, CalendarDays, ExternalLink, FileBarChart2, FileText, Globe2, HeartPulse, ImageIcon, Link2, Pencil, Radar, RadioTower, Sparkles } from "lucide-react";
import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { BrandStatusBadge } from "@/components/brand-vault/brand-status-badge";
import { HealthLevelBadge, HealthRiskBadge } from "@/components/launch-health/health-badges";
import { RiskBadge } from "@/components/reports/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate, formatInputDate } from "@/lib/date";
import { generateProjectReportSummary } from "@/lib/reports/generate-report";
import type { AuditProjectSummary } from "@/hooks/use-audit-summaries";
import type { CaptionProjectSummary } from "@/hooks/use-caption-summaries";
import type { DispatchProjectSummary } from "@/hooks/use-dispatch-summaries";
import type { LaunchHealthReport } from "@/lib/launch-health/types";
import type { LaunchDesignProjectSummary } from "@/hooks/use-launch-design-summaries";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";

export function ProjectCard({
  project,
  brandProfile,
  captionSummary,
  designSummary,
  dispatchSummary,
  auditSummary,
  healthReport,
  onArchive
}: {
  project: LaunchProject;
  brandProfile?: BrandVaultProfile | null;
  captionSummary?: CaptionProjectSummary;
  designSummary?: LaunchDesignProjectSummary;
  dispatchSummary?: DispatchProjectSummary;
  auditSummary?: AuditProjectSummary;
  healthReport?: LaunchHealthReport;
  onArchive: (project: LaunchProject) => void;
}) {
  const reportSummary = generateProjectReportSummary(project);

  return (
    <Card className="p-6 hover:-translate-y-1 hover:bg-white/72">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge variant="soft">{project.projectType}</Badge>
            <Badge variant={project.status === "Launched" ? "gold" : "outline"}>{project.status}</Badge>
          </div>
          <h2 className="mt-4 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
            {project.projectName}
          </h2>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
            {project.tagline || "No tagline added yet."}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Readiness</p>
          <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
            {project.launchReadinessScore}%
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
          {project.checklistCompletedCount}/{project.checklistTotalCount} checklist items
        </div>
        <div className="rounded-2xl border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.2)] px-3 py-2">
          {project.checklistCriticalMissingCount} critical missing
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {healthReport ? (
          <>
            <HealthLevelBadge level={healthReport.level} />
            <HealthRiskBadge risk={healthReport.risk} />
          </>
        ) : null}
        {reportSummary.checklistGenerated ? (
          <>
            <RiskBadge risk={reportSummary.riskLevel} />
            <Badge variant="soft">{reportSummary.confidenceLabel}</Badge>
          </>
        ) : (
          <Badge variant="soft">Generate Radar first</Badge>
        )}
        <BrandStatusBadge profile={brandProfile} />
        <Badge variant={(captionSummary?.savedCount || 0) > 0 ? "gold" : "outline"}>
          {(captionSummary?.savedCount || 0) > 0
            ? `${captionSummary?.savedCount} captions`
            : "No captions"}
        </Badge>
        <Badge variant={(designSummary?.savedCount || 0) > 0 ? "gold" : "outline"}>
          {(designSummary?.savedCount || 0) > 0
            ? `${designSummary?.savedCount} designs`
            : "No designs"}
        </Badge>
        <Badge variant={dispatchSummary?.settings?.isPublic ? "gold" : (dispatchSummary?.publishedCount || 0) > 0 ? "soft" : "outline"}>
          {dispatchSummary?.settings?.isPublic
            ? "Public Dispatch"
            : (dispatchSummary?.publishedCount || 0) > 0
              ? `${dispatchSummary?.publishedCount} updates`
              : "No Dispatch"}
        </Badge>
        {auditSummary?.hasAudit ? (
          <>
            <AuditStatusBadge status={auditSummary.status} />
            <AuditLevelBadge level={auditSummary.level} />
          </>
        ) : (
          <Badge variant="outline">No audit</Badge>
        )}
      </div>

      <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div
          className="h-full rounded-full bg-[var(--gold)]"
          style={{ width: `${healthReport?.score ?? project.launchReadinessScore}%` }}
        />
      </div>
      {healthReport ? (
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          Launch Health {healthReport.score}% · Radar remains {project.launchReadinessScore}%
        </p>
      ) : null}

      <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
          <CalendarDays className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          {formatInputDate(project.launchDate, "No launch date")}
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
          <Sparkles className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          Updated {formatFirestoreDate(project.updatedAt, "recently")}
        </div>
      </div>

      {project.websiteUrl ? (
        <a
          href={project.websiteUrl}
          target="_blank"
          rel="noreferrer"
          className="premium-focus mt-4 inline-flex items-center gap-2 rounded-full text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline"
        >
          {project.websiteUrl}
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : null}

      <div className="mt-6 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
        >
          Open
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/health`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
        >
          <HeartPulse className="h-4 w-4" aria-hidden="true" />
          Health
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/settings`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/launch-radar`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <Radar className="h-4 w-4" aria-hidden="true" />
          Open Radar
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/report`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
          Report
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/brand-vault`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Brand
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/captions`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Captions
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/launch-studio`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          Studio
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/dispatch`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <RadioTower className="h-4 w-4" aria-hidden="true" />
          Dispatch
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/audit`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          Audit
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/reviews`}
          className="premium-focus inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
          Reviews
        </Link>
        <Button type="button" variant="ghost" className="w-full" onClick={() => onArchive(project)}>
          <Archive className="h-4 w-4" aria-hidden="true" />
          Archive
        </Button>
      </div>
    </Card>
  );
}
