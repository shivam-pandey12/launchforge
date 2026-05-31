import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CategoryScore } from "@/lib/reports/types";

export function CategoryBreakdown({ categories }: { categories: CategoryScore[] }) {
  return (
    <Card className="report-print-card p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="soft">Category breakdown</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">
            Where launch confidence is coming from
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
          Scores use checklist points, not only item count, so higher-impact work carries more weight.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <div key={category.category} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--foreground)]">{category.category}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {category.completed}/{category.total} items · {category.pointsCompleted}/{category.pointsTotal} pts
                </p>
              </div>
              <Badge variant={category.status === "Strong" ? "gold" : "soft"}>{category.status}</Badge>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
                {category.score}%
              </p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${category.score}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function CategorySnapshot({
  title,
  categories,
  emptyText
}: {
  title: string;
  categories: CategoryScore[];
  emptyText: string;
}) {
  return (
    <Card className="report-print-card p-6">
      <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">{title}</h2>
      {categories.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{emptyText}</p>
      ) : (
        <div className="mt-5 grid gap-3">
          {categories.map((category) => (
            <div key={category.category} className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div>
                <p className="font-semibold text-[var(--foreground)]">{category.category}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{category.status} · {category.completed}/{category.total} complete</p>
              </div>
              <span className="rounded-full bg-[rgba(236,215,163,0.38)] px-3 py-1 text-sm font-semibold text-[var(--gold-deep)]">
                {category.score}%
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
