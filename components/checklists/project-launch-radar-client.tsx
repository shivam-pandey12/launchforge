"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileBarChart2, Lightbulb, Radar, Search } from "lucide-react";
import { CategoryProgressCard } from "@/components/checklists/category-progress-card";
import { ChecklistFilters, type ChecklistFilterState } from "@/components/checklists/checklist-filters";
import { ChecklistItemCard } from "@/components/checklists/checklist-item-card";
import { CriticalMissingCard } from "@/components/checklists/critical-missing-card";
import { GenerateChecklistCard } from "@/components/checklists/generate-checklist-card";
import { ReadinessScoreCard } from "@/components/checklists/readiness-score-card";
import { RecommendationCard } from "@/components/reports/recommendation-card";
import { ConfidenceBadge, RiskBadge } from "@/components/reports/risk-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState, SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useProjectChecklist } from "@/hooks/use-project-checklist";
import { useProject } from "@/hooks/use-projects";
import { getReadinessLevel, sortChecklistItems } from "@/lib/checklists/scoring";
import type { ChecklistItem } from "@/lib/checklists/types";
import { generateLaunchReadinessReport } from "@/lib/reports/generate-report";

function filterItems(items: ChecklistItem[], filters: ChecklistFilterState) {
  const term = filters.search.trim().toLowerCase();

  return sortChecklistItems(items).filter((item) => {
    const statusMatch =
      filters.status === "All" ||
      (filters.status === "Incomplete" && !item.completed) ||
      (filters.status === "Completed" && item.completed) ||
      (filters.status === "Required" && item.required) ||
      (filters.status === "Critical" && item.critical);
    const categoryMatch = filters.category === "All" || item.category === filters.category;
    const phaseMatch = filters.phase === "All" || item.phase === filters.phase;
    const searchMatch =
      !term ||
      item.title.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term);

    return statusMatch && categoryMatch && phaseMatch && searchMatch;
  });
}

export function ProjectLaunchRadarClient({ projectId }: { projectId: string }) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const {
    items,
    loading,
    error,
    stats,
    categoryProgress,
    criticalMissing,
    recommendedFixes,
    generating,
    busyItemId,
    generateChecklist,
    toggleItem
  } = useProjectChecklist(project);
  const [filters, setFilters] = useState<ChecklistFilterState>({
    status: "All",
    category: "All",
    phase: "All",
    search: ""
  });

  const filteredItems = useMemo(() => filterItems(items, filters), [filters, items]);
  const report = useMemo(() => {
    if (!project || items.length === 0) {
      return null;
    }

    return generateLaunchReadinessReport(project, items);
  }, [items, project]);

  if (projectLoading) {
    return <LoadingState title="Opening Launch Radar" description="Loading this project’s launch readiness workspace." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Radar}
        title="Project not found"
        description="This project does not exist or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Launch Radar`}
        title={project.projectName}
        description="Manual launch readiness tracking for this project. Complete the checklist to raise the score."
        ctaLabel="Project overview"
        ctaHref={`/dashboard/projects/${project.id}/overview`}
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      {items.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href={`/dashboard/projects/${project.id}/report`}
            className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
            View Report
          </Link>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : items.length === 0 ? (
        <GenerateChecklistCard
          project={project}
          generating={generating}
          onGenerate={generateChecklist}
        />
      ) : (
        <>
          <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <ReadinessScoreCard stats={stats} />
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label="Completed"
                value={`${stats.completedCount}/${stats.totalCount}`}
                icon={Radar}
                hint="Checklist items complete."
              />
              <StatCard
                label="Required"
                value={`${stats.requiredCompleted}/${stats.requiredTotal}`}
                icon={Lightbulb}
                hint="Required launch basics."
              />
              <StatCard
                label="Critical"
                value={String(stats.criticalMissingCount)}
                icon={Lightbulb}
                hint="Critical missing blockers."
              />
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {categoryProgress.map((progress) => (
              <CategoryProgressCard key={progress.category} progress={progress} />
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1fr_0.8fr]">
            <CriticalMissingCard items={criticalMissing} />
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <Lightbulb className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
                  Launch guidance
                </h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {report
                  ? report.readinessLevel.explanation
                  : "Focus on critical and required items first. Launch Radar is manual and does not scan your site automatically."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge variant="gold">{getReadinessLevel(stats.readinessScore)}</Badge>
                <Badge variant="soft">{stats.pendingCount} pending</Badge>
                <Badge variant="outline">{stats.totalPoints} total points</Badge>
                {report ? <RiskBadge risk={report.riskLevel} /> : null}
                {report ? <ConfidenceBadge confidence={report.confidenceLabel} /> : null}
              </div>
              {report?.nextBestActions.length ? (
                <div className="mt-5 grid gap-3">
                  {report.nextBestActions.slice(0, 3).map((recommendation) => (
                    <RecommendationCard
                      key={recommendation.id}
                      recommendation={recommendation}
                      projectId={project.id}
                      compact
                    />
                  ))}
                </div>
              ) : null}
            </Card>
          </section>

          <section className="grid gap-4">
            <div>
              <h2 className="font-display text-4xl font-semibold text-[var(--foreground)]">
                Checklist items
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Default order prioritizes critical incomplete items, then required items, then category order.
              </p>
            </div>
            <ChecklistFilters filters={filters} onChange={setFilters} />
            {filteredItems.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No checklist items match these filters"
                description="Try clearing search or switching category, phase, or status filters."
              />
            ) : (
              <div className="grid gap-4">
                {filteredItems.map((item) => (
                  <ChecklistItemCard
                    key={item.id}
                    item={item}
                    busy={busyItemId === item.id}
                    onToggle={(completed) => toggleItem(item, completed)}
                  />
                ))}
              </div>
            )}
          </section>

          <Card className="p-6">
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
              Top recommended fixes
            </h2>
            {recommendedFixes.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Clean launch path — every checklist item is complete.
              </p>
            ) : (
              <div className="mt-5 grid gap-3">
                {recommendedFixes.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                    <div className="flex flex-wrap gap-2">
                      {item.critical ? <Badge variant="gold">Critical</Badge> : null}
                      {item.required ? <Badge variant="outline">Required</Badge> : null}
                      <Badge variant="soft">{item.category}</Badge>
                    </div>
                    <p className="mt-3 font-semibold text-[var(--foreground)]">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
