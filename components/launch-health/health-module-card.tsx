import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { LaunchHealthBreakdownEntry } from "@/lib/launch-health/types";

export function HealthModuleCard({ entry }: { entry: LaunchHealthBreakdownEntry }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge variant={entry.score >= 76 ? "gold" : entry.score === 0 ? "outline" : "soft"}>
            {entry.status}
          </Badge>
          <h3 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">{entry.label}</h3>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Score</p>
          <p className="font-display text-3xl font-semibold text-[var(--foreground)]">{entry.score}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{entry.description}</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">{entry.detail}</p>
      <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${entry.score}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
        <span>Weight {Math.round(entry.weight * 100)}%</span>
        <span>Contribution {entry.weightedScore}/{Math.round(entry.weight * 100)}</span>
      </div>
      <Link
        href={entry.ctaHref}
        className="premium-focus mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline"
      >
        {entry.ctaLabel}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
