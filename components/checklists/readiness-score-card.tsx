import { Gauge } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getReadinessLevel } from "@/lib/checklists/scoring";
import type { ChecklistStats } from "@/lib/checklists/types";

export function ReadinessScoreCard({ stats }: { stats: ChecklistStats }) {
  const level = getReadinessLevel(stats.readinessScore);

  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.92)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">
            Launch readiness
          </p>
          <div className="mt-5 flex items-end gap-2">
            <span className="font-display text-7xl font-semibold leading-none text-[var(--foreground)]">
              {stats.readinessScore}
            </span>
            <span className="pb-3 text-lg text-[var(--muted)]">/100</span>
          </div>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
          <Gauge className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-6 h-3 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div
          className="h-full rounded-full bg-[var(--gold)] transition-all duration-300"
          style={{ width: `${stats.readinessScore}%` }}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Badge variant="gold">{level}</Badge>
        <span className="rounded-full border border-[var(--border)] bg-white/58 px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
          {stats.completedCount}/{stats.totalCount} complete
        </span>
        <span className="rounded-full border border-[var(--border)] bg-white/58 px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
          {stats.completedPoints}/{stats.totalPoints} pts
        </span>
      </div>
    </div>
  );
}
