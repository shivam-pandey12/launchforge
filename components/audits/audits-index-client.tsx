"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Globe2, HeartPulse, Search } from "lucide-react";
import { AuditProjectCard } from "@/components/audits/audit-project-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useAuditSummaries, sortProjectsByAuditAttention } from "@/hooks/use-audit-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { auditLevels, type AuditLevel } from "@/lib/audits/types";
import { routes } from "@/lib/constants";

export function AuditsIndexClient() {
  const { projects, loading, error } = useUserProjects();
  const { summaries, auditedCount, averageScore, criticalIssues, failedCount } = useAuditSummaries(projects);
  const [levelFilter, setLevelFilter] = useState<AuditLevel | "All">("All");

  const sortedProjects = useMemo(() => sortProjectsByAuditAttention(projects), [projects]);
  const filteredProjects = sortedProjects.filter((project) => {
    if (levelFilter === "All") return true;
    return summaries[project.id]?.level === levelFilter && summaries[project.id]?.hasAudit;
  });

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Auto Website Audit"
        title="Website Audits"
        description="Run bounded public website checks for launch basics. Audit scores stay separate from manual Launch Radar readiness."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Audited projects" value={loading ? "..." : String(auditedCount)} icon={Globe2} hint="Projects with at least one audit." />
        <StatCard label="Average audit score" value={`${averageScore}%`} icon={Globe2} hint="Completed audits only." />
        <StatCard label="Critical issues" value={String(criticalIssues)} icon={Globe2} hint="High-impact website blockers." />
        <StatCard label="Failed audits" value={String(failedCount)} icon={Globe2} hint="Unreachable or safely blocked scans." />
      </section>

      <Card className="border-[rgba(185,155,85,0.24)] bg-[rgba(255,248,236,0.88)] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="gold">Launch Health input</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
              Website Audit contributes 20% to Launch Health
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Audit scores remain separate from manual Launch Radar readiness, then roll into the private combined health view.
            </p>
          </div>
          <Link
            href={routes.launchHealth}
            className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            Open Health
          </Link>
        </div>
      </Card>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem_auto] sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">Filter by audit level</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Projects needing attention appear first.</p>
          </div>
          <Select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value as AuditLevel | "All")}>
            <option value="All">All levels</option>
            {auditLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </Select>
          <Badge variant="soft" className="justify-center">
            {filteredProjects.length} projects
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
          icon={Globe2}
          title="Create a project before auditing"
          description="Website audits run against a project URL, so create a launch project first."
          ctaLabel="Create project"
          ctaHref={routes.newProject}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No projects match this audit level"
          description="Try the All filter or run a new audit on one of your projects."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredProjects.map((project) => (
            <AuditProjectCard key={project.id} project={project} summary={summaries[project.id]} />
          ))}
        </div>
      )}
    </div>
  );
}
