import { ShieldCheck } from "lucide-react";
import { ConfidenceBadge, RiskBadge } from "@/components/reports/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { LaunchReadinessReport } from "@/lib/reports/types";

export function ReportScoreCard({ report }: { report: LaunchReadinessReport }) {
  return (
    <Card className="report-print-card overflow-hidden bg-[rgba(255,248,236,0.9)] p-6 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1fr] lg:items-center">
        <div className="relative mx-auto flex aspect-square w-full max-w-64 items-center justify-center rounded-full border border-[rgba(185,155,85,0.28)] bg-white/58">
          <div
            className="absolute inset-3 rounded-full"
            style={{
              background: `conic-gradient(var(--gold) ${report.overallScore * 3.6}deg, rgba(42,33,22,0.08) 0deg)`
            }}
          />
          <div className="relative flex h-[78%] w-[78%] flex-col items-center justify-center rounded-full bg-[var(--card-strong)] text-center shadow-[inset_0_0_0_1px_rgba(185,155,85,0.2)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Overall score</p>
            <p className="font-display text-6xl font-semibold text-[var(--foreground)]">{report.overallScore}</p>
            <p className="text-sm font-semibold text-[var(--muted)]">/100</p>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="gold">{report.readinessLevel.label}</Badge>
            <RiskBadge risk={report.riskLevel} />
            <ConfidenceBadge confidence={report.confidenceLabel} />
          </div>
          <h2 className="mt-5 font-display text-4xl font-semibold text-[var(--foreground)] sm:text-5xl">
            Premium readiness report
          </h2>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{report.readinessLevel.explanation}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ["Required", `${report.requiredCompletionScore}%`],
              ["Checklist", `${report.completedCount}/${report.totalCount}`],
              ["Blockers", String(report.criticalMissingCount)]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-[var(--border)] bg-white/58 p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
                <p className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3 rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.18)] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
            <p className="text-sm leading-6 text-[var(--muted)]">
              {report.readinessLevel.recommendedMindset} {report.readinessLevel.nextActionText}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
