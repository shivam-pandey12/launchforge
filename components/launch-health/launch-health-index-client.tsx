"use client";

import { useMemo, useState } from "react";
import { Activity, CircleAlert, Search, ShieldCheck } from "lucide-react";
import { LaunchHealthProjectCard } from "@/components/launch-health/launch-health-project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useLaunchHealthSummaries } from "@/hooks/use-launch-health-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import { launchHealthRiskRank } from "@/lib/launch-health/generate-report";
import type { LaunchHealthLevel } from "@/lib/launch-health/types";

const levels: Array<LaunchHealthLevel | "All"> = [
  "All",
  "Fragile Launch",
  "Foundation Needed",
  "Launch Building",
  "Launch Ready",
  "Launch System Strong"
];

export function LaunchHealthIndexClient() {
  const { projects, loading: projectsLoading, error: projectsError } = useUserProjects();
  const { reports, averageScore, launchReadyCount, highestRiskReport, loading, error } = useLaunchHealthSummaries(projects);
  const [levelFilter, setLevelFilter] = useState<LaunchHealthLevel | "All">("All");
  const [sort, setSort] = useState("risk");

  const visibleProjects = useMemo(() => {
    const filtered = projects.filter((project) => {
      const report = reports[project.id];
      return levelFilter === "All" || report?.level === levelFilter;
    });

    return [...filtered].sort((a, b) => {
      const aReport = reports[a.id];
      const bReport = reports[b.id];
      if (!aReport || !bReport) return 0;
      if (sort === "score") return aReport.score - bReport.score;
      if (sort === "updated") {
        const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
        const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
        return bTime - aTime;
      }
      if (sort === "launchDate") return String(a.launchDate || "9999").localeCompare(String(b.launchDate || "9999"));
      if (launchHealthRiskRank[aReport.risk] !== launchHealthRiskRank[bReport.risk]) {
        return launchHealthRiskRank[aReport.risk] - launchHealthRiskRank[bReport.risk];
      }
      return aReport.score - bReport.score;
    });
  }, [levelFilter, projects, reports, sort]);

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Command center"
        title="Launch Health"
        description="Combine manual checklist progress, website audits, brand setup, captions, visuals, Dispatch, and project profile readiness."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Average health" value={`${averageScore}%`} icon={Activity} hint="Across active projects." />
        <StatCard label="Launch-ready projects" value={String(launchReadyCount)} icon={ShieldCheck} hint="Launch Ready or stronger." />
        <StatCard label="Highest risk" value={highestRiskReport?.projectName || "None"} icon={CircleAlert} hint={highestRiskReport?.risk || "No projects yet."} />
        <StatCard label="Active projects" value={projectsLoading ? "..." : String(projects.length)} icon={Activity} hint="Private dashboard only." />
      </section>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_14rem_14rem_auto] md:items-center">
          <div>
            <p className="font-semibold text-[var(--foreground)]">Health filters</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Sort by risk, lowest score, updated date, or launch date.</p>
          </div>
          <Select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value as LaunchHealthLevel | "All")}>
            {levels.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="risk">Highest risk</option>
            <option value="score">Lowest score</option>
            <option value="updated">Recently updated</option>
            <option value="launchDate">Launch date</option>
          </Select>
          <Badge variant="soft" className="justify-center">{visibleProjects.length} projects</Badge>
        </div>
      </Card>

      {projectsError || error ? <Alert variant="error">{projectsError || error}</Alert> : null}

      {projectsLoading || loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="Create a project before tracking Launch Health"
          description="Launch Health combines private project readiness signals, so it starts after your first project exists."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : visibleProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No projects match this health level"
          description="Try another level filter or open a project health page to inspect all modules."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibleProjects.map((project) => (
            <LaunchHealthProjectCard key={project.id} project={project} report={reports[project.id]} />
          ))}
        </div>
      )}
    </div>
  );
}
