import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";
import { HealthLevelBadge, HealthRiskBadge } from "@/components/launch-health/health-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { LaunchHealthReport } from "@/lib/launch-health/types";
import type { LaunchProject } from "@/types/project";

const compactLabels = {
  radar: "Radar",
  audit: "Audit",
  brand: "Brand",
  captions: "Captions",
  studio: "Studio",
  dispatch: "Dispatch",
  profile: "Profile"
};

export function LaunchHealthProjectCard({
  project,
  report
}: {
  project: LaunchProject;
  report: LaunchHealthReport;
}) {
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
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{report.summary}</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Health</p>
          <p className="font-display text-3xl font-semibold text-[var(--foreground)]">{report.score}%</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <HealthLevelBadge level={report.level} />
        <HealthRiskBadge risk={report.risk} />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {report.breakdown.slice(0, 6).map((entry) => (
          <div key={entry.key}>
            <div className="mb-1 flex items-center justify-between text-xs text-[var(--muted)]">
              <span>{compactLabels[entry.key]}</span>
              <span>{entry.score}%</span>
            </div>
            <div className="h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${entry.score}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/45 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">Top next action</p>
        <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
          {report.nextBestActions[0]?.title || "Keep launch systems polished."}
        </p>
      </div>
      <Link
        href={`/dashboard/projects/${project.id}/health`}
        className="premium-focus mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
      >
        <Activity className="h-4 w-4" aria-hidden="true" />
        Open Health
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
