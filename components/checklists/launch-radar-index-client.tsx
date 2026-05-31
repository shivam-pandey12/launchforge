"use client";

import Link from "next/link";
import { Radar, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SkeletonCard } from "@/components/shared/loading-state";
import { RiskBadge } from "@/components/reports/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { useUserProjects } from "@/hooks/use-projects";
import { getReadinessLevel } from "@/lib/checklists/scoring";
import type { ReadinessLevel } from "@/lib/checklists/types";
import { routes } from "@/lib/constants";
import { generateProjectReportSummary } from "@/lib/reports/generate-report";
import type { LaunchProject } from "@/types/project";

type RadarFilter = ReadinessLevel | "All";

function sortAttentionFirst(projects: LaunchProject[]) {
  return [...projects].sort((a, b) => {
    if (a.checklistCriticalMissingCount !== b.checklistCriticalMissingCount) {
      return b.checklistCriticalMissingCount - a.checklistCriticalMissingCount;
    }
    if (a.launchReadinessScore !== b.launchReadinessScore) {
      return a.launchReadinessScore - b.launchReadinessScore;
    }
    return a.projectName.localeCompare(b.projectName);
  });
}

function RadarProjectCard({ project }: { project: LaunchProject }) {
  const level = getReadinessLevel(project.launchReadinessScore);
  const reportSummary = generateProjectReportSummary(project);

  return (
    <Card className="p-6 hover:-translate-y-1 hover:bg-white/72">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge variant="soft">{project.projectType}</Badge>
            <Badge variant="outline">{project.status}</Badge>
            <Badge variant="gold">{level}</Badge>
            {reportSummary.checklistGenerated ? (
              <RiskBadge risk={reportSummary.riskLevel} />
            ) : (
              <Badge variant="soft">Needs Radar</Badge>
            )}
          </div>
          <h2 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">
            {project.projectName}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {project.tagline || "Generate a Launch Radar to clarify the next launch tasks."}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Readiness</p>
          <p className="font-display text-4xl font-semibold text-[var(--foreground)]">
            {project.launchReadinessScore}%
          </p>
        </div>
      </div>
      <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div
          className="h-full rounded-full bg-[var(--gold)]"
          style={{ width: `${project.launchReadinessScore}%` }}
        />
      </div>
      <div className="mt-5 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
          {project.checklistCompletedCount}/{project.checklistTotalCount} checklist items
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/38 px-3 py-2">
          {project.checklistCriticalMissingCount} critical missing
        </div>
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Link
          href={`/dashboard/projects/${project.id}/launch-radar`}
          className="premium-focus inline-flex h-11 items-center justify-center rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
        >
          Open Radar
        </Link>
        <Link
          href={`/dashboard/projects/${project.id}/report`}
          className="premium-focus inline-flex h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82"
        >
          View Report
        </Link>
      </div>
    </Card>
  );
}

export function LaunchRadarIndexClient() {
  const { projects, loading, error } = useUserProjects();
  const [filter, setFilter] = useState<RadarFilter>("All");

  const filteredProjects = useMemo(() => {
    const sorted = sortAttentionFirst(projects);
    if (filter === "All") return sorted;
    return sorted.filter((project) => getReadinessLevel(project.launchReadinessScore) === filter);
  }, [filter, projects]);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Launch Radar"
        title="Launch readiness across every project"
        description="See which projects need attention first, then open a project radar to generate or complete the checklist."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem] sm:items-center">
          <div>
            <p className="font-semibold text-[var(--foreground)]">Projects needing attention appear first.</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Sorted by critical blockers, then lowest readiness score.</p>
          </div>
          <Select
            aria-label="Readiness level filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value as RadarFilter)}
          >
            {["All", "Not Ready", "Needs Work", "Almost Ready", "Launch Ready", "Polished Launch"].map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Radar}
          title="Create a project to generate your first Launch Radar"
          description="Launch Radar needs a project before it can build the launch checklist."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No projects match this readiness filter"
          description="Try another readiness level or open all projects."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredProjects.map((project) => (
            <RadarProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
