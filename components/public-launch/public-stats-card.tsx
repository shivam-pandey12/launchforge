import { BarChart3 } from "lucide-react";

export function PublicStatsCard({
  views = 0,
  updatesViews = 0,
  shares = 0,
  ctaClicks = 0
}: {
  views?: number;
  updatesViews?: number;
  shares?: number;
  ctaClicks?: number;
}) {
  return (
    <div className="rounded-[1.25rem] border border-[var(--border)] bg-white/45 p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(232,214,154,0.24)] text-[var(--gold-deep)]">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Public stats</p>
          <p className="font-display text-2xl font-semibold text-[var(--foreground)]">{views} views</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-3">
          <p className="font-display text-xl font-semibold text-[var(--foreground)]">{updatesViews}</p>
          <p className="text-xs text-[var(--muted)]">Timeline</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-3">
          <p className="font-display text-xl font-semibold text-[var(--foreground)]">{shares}</p>
          <p className="text-xs text-[var(--muted)]">Shares</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-3">
          <p className="font-display text-xl font-semibold text-[var(--foreground)]">{ctaClicks}</p>
          <p className="text-xs text-[var(--muted)]">CTA</p>
        </div>
      </div>
    </div>
  );
}
