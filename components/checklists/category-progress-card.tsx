import type { CategoryProgress } from "@/lib/checklists/types";

export function CategoryProgressCard({ progress }: { progress: CategoryProgress }) {
  return (
    <div className="rounded-[1.25rem] border border-[var(--border)] bg-white/55 p-4 shadow-[0_14px_45px_rgba(42,33,22,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--foreground)]">{progress.category}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {progress.completed}/{progress.total} complete
          </p>
        </div>
        <span className="rounded-full bg-[rgba(236,215,163,0.38)] px-3 py-1 text-xs font-semibold text-[var(--gold-deep)]">
          {progress.percentage}%
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div
          className="h-full rounded-full bg-[var(--gold)] transition-all duration-300"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
    </div>
  );
}
