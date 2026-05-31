"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { activeProjectStatuses, projectTypes, routes } from "@/lib/constants";
import type { AuditSummariesByProject } from "@/hooks/use-audit-summaries";
import type { BrandProfilesByProject } from "@/hooks/use-brand-vault-profiles";
import type { CaptionSummariesByProject } from "@/hooks/use-caption-summaries";
import type { DispatchSummariesByProject } from "@/hooks/use-dispatch-summaries";
import type { LaunchHealthReportsByProject } from "@/hooks/use-launch-health-summaries";
import type { LaunchDesignSummariesByProject } from "@/hooks/use-launch-design-summaries";
import type { LaunchProject, ProjectStatus, ProjectType } from "@/types/project";
import { ProjectCard } from "./project-card";

export function ProjectList({
  projects,
  loading,
  error,
  brandProfiles,
  captionSummaries,
  designSummaries,
  dispatchSummaries,
  auditSummaries,
  healthReports,
  onArchive
}: {
  projects: LaunchProject[];
  loading: boolean;
  error: string | null;
  brandProfiles?: BrandProfilesByProject;
  captionSummaries?: CaptionSummariesByProject;
  designSummaries?: LaunchDesignSummariesByProject;
  dispatchSummaries?: DispatchSummariesByProject;
  auditSummaries?: AuditSummariesByProject;
  healthReports?: LaunchHealthReportsByProject;
  onArchive: (project: LaunchProject) => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProjectStatus | "All">("All");
  const [type, setType] = useState<ProjectType | "All">("All");

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        !term ||
        project.projectName.toLowerCase().includes(term) ||
        project.tagline.toLowerCase().includes(term);
      const matchesStatus = status === "All" || project.status === status;
      const matchesType = type === "All" || project.projectType === type;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [projects, search, status, type]);

  return (
    <div className="grid gap-6">
      <Card className="p-4">
        <div className="grid gap-3 xl:grid-cols-[1fr_12rem_12rem_auto] xl:items-center">
          <label className="relative block">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
            <Input
              className="pl-11"
              placeholder="Search by project name or tagline"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <Select value={status} onChange={(event) => setStatus(event.target.value as ProjectStatus | "All")} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {activeProjectStatuses.map((nextStatus) => (
              <option key={nextStatus} value={nextStatus}>
                {nextStatus}
              </option>
            ))}
          </Select>
          <Select value={type} onChange={(event) => setType(event.target.value as ProjectType | "All")} aria-label="Filter by project type">
            <option value="All">All types</option>
            {projectTypes.map((nextType) => (
              <option key={nextType} value={nextType}>
                {nextType}
              </option>
            ))}
          </Select>
          <Badge variant="soft" className="justify-center">
            {filteredProjects.length} active
          </Badge>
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
          icon={Search}
          title="No launch projects yet"
          description="Create your first real Firestore-backed launch project to start preparing a release."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No projects match those filters"
          description="Try a different search, status, or project type filter."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              brandProfile={brandProfiles?.[project.id]}
              captionSummary={captionSummaries?.[project.id]}
              designSummary={designSummaries?.[project.id]}
              dispatchSummary={dispatchSummaries?.[project.id]}
              auditSummary={auditSummaries?.[project.id]}
              healthReport={healthReports?.[project.id]}
              onArchive={onArchive}
            />
          ))}
        </div>
      )}
    </div>
  );
}
