import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LaunchRecommendation } from "@/lib/reports/types";

const severityClasses: Record<LaunchRecommendation["severity"], string> = {
  Critical: "border-[rgba(185,130,48,0.34)] bg-[rgba(236,187,102,0.18)] text-[#7a4b12]",
  High: "border-[rgba(185,155,85,0.36)] bg-[rgba(236,215,163,0.36)] text-[#8b5f18]",
  Medium: "border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.22)] text-[var(--gold-deep)]",
  Low: "border-[var(--border)] bg-white/45 text-[var(--muted)]"
};

export function RecommendationCard({
  recommendation,
  projectId,
  compact = false
}: {
  recommendation: LaunchRecommendation;
  projectId: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--border)] bg-white/45 p-4 shadow-[0_14px_42px_rgba(42,33,22,0.05)]",
        compact ? "p-4" : "sm:p-5"
      )}
    >
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline" className={severityClasses[recommendation.severity]}>
          {recommendation.severity}
        </Badge>
        <Badge variant="soft">{recommendation.type}</Badge>
        <Badge variant="outline">{recommendation.category}</Badge>
      </div>
      <div className="mt-4 flex gap-3">
        <Sparkles className="mt-1 h-5 w-5 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
        <div>
          <h3 className="font-semibold text-[var(--foreground)]">{recommendation.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{recommendation.description}</p>
          {!compact ? (
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              <span className="font-semibold text-[var(--foreground)]">Reason:</span> {recommendation.reason}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          {recommendation.relatedChecklistItemIds.length} related item{recommendation.relatedChecklistItemIds.length === 1 ? "" : "s"}
        </p>
        <Link
          href={`/dashboard/projects/${projectId}/launch-radar`}
          className="premium-focus inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline"
        >
          {recommendation.actionLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
