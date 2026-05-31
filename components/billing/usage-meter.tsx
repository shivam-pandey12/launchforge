import { formatLimit, isUnlimited } from "@/lib/billing/plans";
import { cn } from "@/lib/utils";

export function UsageMeter({
  label,
  used,
  limit,
  hint
}: {
  label: string;
  used: number;
  limit: number;
  hint?: string;
}) {
  const unlimited = isUnlimited(limit);
  const percentage = unlimited ? 28 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  const reached = !unlimited && used >= limit;
  const near = !unlimited && used / Math.max(limit, 1) >= 0.8 && !reached;
  const status = unlimited ? "Unlimited" : reached ? "Limit Reached" : near ? "Near Limit" : "Healthy";

  return (
    <div className="rounded-[1.25rem] border border-[var(--border)] bg-white/48 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[var(--foreground)]">{label}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{hint || status}</p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em]",
            reached
              ? "bg-[rgba(159,63,50,0.1)] text-[var(--danger)]"
              : "bg-[rgba(236,215,163,0.34)] text-[var(--gold-deep)]"
          )}
        >
          {status}
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="font-display text-3xl font-semibold text-[var(--foreground)]">{used}</p>
        <p className="text-sm font-semibold text-[var(--muted)]">/ {formatLimit(limit)}</p>
      </div>
      <div className="mt-4 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
