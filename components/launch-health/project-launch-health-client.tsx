"use client";

import Link from "next/link";
import { Activity, CircleAlert, FileBarChart2, Globe2, Radar, RadioTower } from "lucide-react";
import { CopyHealthSummary } from "@/components/launch-health/copy-health-summary";
import { HealthModuleCard } from "@/components/launch-health/health-module-card";
import { HealthScoreCard } from "@/components/launch-health/health-score-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useLaunchHealth } from "@/hooks/use-launch-health";
import { useProject } from "@/hooks/use-projects";

function AreaList({
  title,
  areas
}: {
  title: string;
  areas: NonNullable<ReturnType<typeof useLaunchHealth>["report"]>["breakdown"];
}) {
  return (
    <Card className="p-6">
      <Badge variant="soft">{title}</Badge>
      <div className="mt-5 grid gap-3">
        {areas.map((area) => (
          <Link key={area.key} href={area.ctaHref} className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--foreground)]">{area.label}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{area.status} · {area.detail}</p>
              </div>
              <span className="rounded-full bg-[rgba(236,215,163,0.34)] px-3 py-1 text-sm font-semibold text-[var(--gold-deep)]">{area.score}%</span>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function ProjectLaunchHealthClient({ projectId }: { projectId: string }) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const { report, loading, error } = useLaunchHealth(project);

  if (projectLoading) {
    return <LoadingState title="Opening Launch Health" description="Loading the selected launch project." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Activity}
        title="Project not found"
        description="This health page is not available to your account, or the project was archived."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  if (loading || !report) {
    return <LoadingState title="Calculating Launch Health" description="Reading project modules and private readiness signals." />;
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Launch Health`}
        title={`${project.projectName} launch health`}
        description="A private combined score across checklist, audit, brand, copy, visuals, Dispatch, and profile readiness."
        ctaLabel="Back to overview"
        ctaHref={`/dashboard/projects/${project.id}/overview`}
      />
      {error ? <Alert variant="error">{error}</Alert> : null}

      <HealthScoreCard report={report} />

      <div className="flex flex-wrap gap-3">
        <Link href={`/dashboard/projects/${project.id}/launch-radar`} className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82">
          <Radar className="h-4 w-4" aria-hidden="true" />
          Launch Radar
        </Link>
        <Link href={`/dashboard/projects/${project.id}/audit`} className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82">
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          Website Audit
        </Link>
        <Link href={`/dashboard/projects/${project.id}/report`} className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82">
          <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
          Launch Report
        </Link>
        <Link href={`/dashboard/projects/${project.id}/dispatch`} className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[#161412] transition hover:bg-white/82">
          <RadioTower className="h-4 w-4" aria-hidden="true" />
          Dispatch
        </Link>
        <CopyHealthSummary report={report} />
      </div>

      <Card className="p-6">
        <Badge variant="gold">Health Breakdown</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Weighted module scores</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {report.breakdown.map((entry) => (
            <HealthModuleCard key={entry.key} entry={entry} />
          ))}
        </div>
      </Card>

      <section className="grid gap-5 lg:grid-cols-2">
        <AreaList title="Weakest areas" areas={report.weakestAreas} />
        <AreaList title="Strongest areas" areas={report.strongestAreas} />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <Card className="p-6">
          <Badge variant="gold">Next Best Actions</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">What to do next</h2>
          <div className="mt-5 grid gap-3">
            {report.nextBestActions.length === 0 ? (
              <p className="text-sm leading-6 text-[var(--muted)]">No urgent health actions right now. Keep polishing launch assets and updates.</p>
            ) : report.nextBestActions.map((action) => (
              <Link key={action.id} href={action.href} className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75">
                <Badge variant="soft">Priority {action.priority}</Badge>
                <p className="mt-3 font-semibold text-[var(--foreground)]">{action.title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{action.description}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">{action.actionLabel}</p>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <Badge variant="soft">Launch Blockers</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Combined blockers</h2>
          <div className="mt-5 grid gap-3">
            {report.blockers.length === 0 ? (
              <p className="text-sm leading-6 text-[var(--muted)]">No combined blockers right now. Continue monitoring manual and automatic launch signals.</p>
            ) : report.blockers.map((blocker) => (
              <Link key={blocker.id} href={blocker.href} className="premium-focus rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.18)] p-4 transition hover:bg-[rgba(236,215,163,0.28)]">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                  <div>
                    <Badge variant={blocker.severity === "Critical" ? "dark" : "soft"}>{blocker.severity}</Badge>
                    <p className="mt-3 font-semibold text-[var(--foreground)]">{blocker.title}</p>
                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{blocker.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <Badge variant="soft">Progress snapshot</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Setup to promotion path</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {["Setup", "Check", "Brand", "Content", "Visuals", "Publish"].map((step, index) => (
            <div key={step} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--gold-soft)] text-sm font-bold text-[var(--midnight)]">{index + 1}</span>
              <p className="mt-4 font-semibold text-[var(--foreground)]">{step}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
