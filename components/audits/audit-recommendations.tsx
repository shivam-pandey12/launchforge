import { ListChecks } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AuditRecommendation } from "@/lib/audits/types";

export function AuditRecommendations({ recommendations }: { recommendations: AuditRecommendation[] }) {
  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No audit recommendations"
        description="The supported public checks look clean. Keep Launch Radar for manual readiness review."
      />
    );
  }

  return (
    <Card className="p-6">
      <Badge variant="soft">Rule-based recommendations</Badge>
      <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Next website fixes</h2>
      <div className="mt-5 grid gap-3">
        {recommendations.map((recommendation) => (
          <div key={recommendation.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Priority {recommendation.priority}</Badge>
              <Badge variant="outline">{recommendation.category}</Badge>
            </div>
            <p className="mt-3 font-semibold text-[var(--foreground)]">{recommendation.title}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{recommendation.description}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">
              {recommendation.actionLabel}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
