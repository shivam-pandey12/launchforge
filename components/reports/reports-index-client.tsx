"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FileBarChart2, Radar, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { ConfidenceBadge, RiskBadge } from "@/components/reports/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useUserProjects } from "@/hooks/use-projects";
import { generateProjectReportSummary } from "@/lib/reports/generate-report";
import { riskLevelRank } from "@/lib/reports/scoring";
import type { RiskLevel } from "@/lib/reports/types";

const filters: Array<RiskLevel | "All"> = [
  "All",
  "Critical Risk",
  "High Risk",
  "Medium Risk",
  "Low Risk",
  "Launch Safe"
];

export function ReportsIndexClient() {
  const { projects, loading, error } = useUserProjects();
  const [filter, setFilter] = useState<RiskLevel | "All">("All");
  const summaries = useMemo(
    () =>
      projects
        .map(generateProjectReportSummary)
        .sort((a, b) => {
          if (riskLevelRank[a.riskLevel] !== riskLevelRank[b.riskLevel]) {
            return riskLevelRank[a.riskLevel] - riskLevelRank[b.riskLevel];
          }

          if (a.criticalMissingCount !== b.criticalMissingCount) {
            return b.criticalMissingCount - a.criticalMissingCount;
          }

          return a.overallScore - b.overallScore;
        }),
    [projects]
  );
  const filteredSummaries = filter === "All"
    ? summaries
    : summaries.filter((summary) => summary.riskLevel === filter);

  if (loading) {
    return <LoadingState title="Loading reports" description="Preparing report summaries from your active projects." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={FileBarChart2}
        title="Reports unavailable"
        description={error}
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Launch intelligence"
        title="Reports"
        description="Review project readiness, estimated risk, launch confidence, and report access from one premium command surface."
        ctaLabel="Create project"
        ctaHref="/dashboard/projects/new"
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FileBarChart2}
          title="No launch reports yet"
          description="Create a project and generate Launch Radar to unlock advanced readiness reports."
          ctaLabel="Create your first project"
          ctaHref="/dashboard/projects/new"
        />
      ) : (
        <>
          <Card className="print-hidden p-4">
            <div className="subtle-scrollbar flex gap-2 overflow-x-auto pb-1">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`premium-focus shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    filter === item
                      ? "border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.5)] text-[var(--gold-deep)]"
                      : "border-[var(--border)] bg-white/45 text-[var(--muted)] hover:bg-white/75"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </Card>

          {filteredSummaries.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No reports match this risk filter"
              description="Switch to another risk level or open all report summaries."
            />
          ) : (
            <section className="grid gap-5 lg:grid-cols-2">
              {filteredSummaries.map((summary) => (
                <Card key={summary.projectId} className="p-6 hover:-translate-y-1 hover:bg-white/72">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="soft">{summary.projectType}</Badge>
                        <Badge variant="outline">{summary.projectStatus}</Badge>
                      </div>
                      <h2 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">
                        {summary.projectName}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{summary.summary}</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Score</p>
                      <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
                        {summary.overallScore}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {summary.checklistGenerated ? (
                      <>
                        <RiskBadge risk={summary.riskLevel} />
                        <ConfidenceBadge confidence={summary.confidenceLabel} />
                      </>
                    ) : (
                      <Badge variant="soft">Generate Launch Radar first</Badge>
                    )}
                    <Badge variant="soft">{summary.criticalMissingCount} blockers</Badge>
                    <Badge variant="outline">{summary.estimatedActionCount} actions</Badge>
                  </div>

                  <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
                    <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${summary.overallScore}%` }} />
                  </div>

                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    <Link
                      href={`/dashboard/projects/${summary.projectId}/report`}
                      className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
                    >
                      <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
                      Open Report
                    </Link>
                    <Link
                      href={`/dashboard/projects/${summary.projectId}/launch-radar`}
                      className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/45 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/75"
                    >
                      <Radar className="h-4 w-4" aria-hidden="true" />
                      Open Radar
                    </Link>
                  </div>
                </Card>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
