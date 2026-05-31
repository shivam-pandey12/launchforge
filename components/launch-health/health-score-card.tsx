import { Activity, ShieldCheck } from "lucide-react";
import { HealthLevelBadge, HealthRiskBadge } from "@/components/launch-health/health-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { LaunchHealthReport } from "@/lib/launch-health/types";

export function HealthScoreCard({ report }: { report: LaunchHealthReport }) {
  return (
    <Card className="overflow-hidden border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.94)] p-0 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
      <div className="relative p-7">
        <div className="absolute inset-0 opacity-[0.28] [background-image:linear-gradient(rgba(185,155,85,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(185,155,85,0.16)_1px,transparent_1px)] [background-size:34px_34px]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Launch Health</Badge>
              <HealthLevelBadge level={report.level} />
              <HealthRiskBadge risk={report.risk} />
            </div>
            <h2 className="mt-5 font-display text-6xl font-semibold text-[var(--foreground)]">
              {report.score}/100
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{report.summary}</p>
          </div>
          <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/52 p-5">
            <Activity className="h-6 w-6 text-[var(--gold-deep)]" aria-hidden="true" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Next best action
            </p>
            <p className="mt-2 max-w-sm text-lg font-semibold leading-7 text-[var(--foreground)]">
              {report.nextBestActions[0]?.title || "Keep launch systems polished."}
            </p>
          </div>
        </div>
        <div className="relative mt-7 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
          <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${report.score}%` }} />
        </div>
        <div className="relative mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          Launch Health combines manual and automatic signals. It is guidance, not a guarantee of launch success.
        </div>
      </div>
    </Card>
  );
}
