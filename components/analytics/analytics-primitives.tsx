"use client";

import { ArrowUpRight, MousePointerClick, Share2, TrendingUp } from "lucide-react";
import type { AnalyticsCounterMap, AnalyticsRange, AnalyticsSeriesPoint } from "@/lib/analytics/types";
import { analyticsRangeOptions } from "@/lib/analytics/types";
import { cn } from "@/lib/utils";

export function AnalyticsRangeFilter({
  value,
  onChange
}: {
  value: AnalyticsRange;
  onChange: (value: AnalyticsRange) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Analytics date range">
      {analyticsRangeOptions.map((range) => (
        <button
          key={range}
          type="button"
          onClick={() => onChange(range)}
          className={cn(
            "premium-focus h-10 rounded-full border px-4 text-sm font-semibold transition",
            value === range
              ? "border-[rgba(185,155,85,0.38)] bg-[var(--gold-soft)] text-[#11100d]"
              : "border-[var(--border)] bg-white/52 text-[var(--muted)] hover:bg-white/82 hover:text-[var(--foreground)]"
          )}
        >
          {range === "all" ? "All" : range}
        </button>
      ))}
    </div>
  );
}

export function AnalyticsMetric({
  label,
  value,
  hint,
  tone = "light"
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "light" | "dark";
}) {
  const Icon = label.toLowerCase().includes("share")
    ? Share2
    : label.toLowerCase().includes("cta")
      ? MousePointerClick
      : TrendingUp;

  return (
    <div
      className={cn(
        "rounded-[1.25rem] border p-5",
        tone === "dark"
          ? "border-[rgba(236,215,163,0.16)] bg-white/[0.06] text-[#fff8ec]"
          : "border-[var(--border)] bg-white/45 text-[var(--foreground)]"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={cn("text-xs font-semibold uppercase tracking-[0.12em]", tone === "dark" ? "text-[#d8cbb3]" : "text-[var(--muted)]")}>
            {label}
          </p>
          <p className={cn("mt-3 font-display text-4xl font-semibold", tone === "dark" ? "text-[#fff8ec]" : "text-[var(--foreground)]")}>
            {value}
          </p>
          {hint ? <p className={cn("mt-2 text-xs", tone === "dark" ? "text-[#cbb992]" : "text-[var(--muted)]")}>{hint}</p> : null}
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.26)] text-[var(--gold-deep)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

export function AnalyticsLineChart({ series }: { series: AnalyticsSeriesPoint[] }) {
  const values = series.map((point) => point.views);
  const max = Math.max(...values, 1);
  const points = series.map((point, index) => {
    const x = series.length <= 1 ? 0 : (index / (series.length - 1)) * 100;
    const y = 100 - (point.views / max) * 82 - 9;
    return `${x},${y}`;
  });

  return (
    <div className="rounded-[1.5rem] border border-[var(--border)] bg-white/45 p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Daily trend</p>
          <h3 className="mt-1 font-display text-3xl font-semibold text-[var(--foreground)]">Views, CTA, and shares</h3>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-[var(--muted)]">
          <span>Gold: views</span>
          <span>Dark: CTA</span>
          <span>Muted: shares</span>
        </div>
      </div>
      {series.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-10 text-center">
          <p className="font-semibold text-[var(--foreground)]">No analytics events yet</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Tracking begins after an enabled Dispatch public page receives launch-page views, updates-page views, post views, CTA clicks, shares, or copy-link actions.
          </p>
        </div>
      ) : (
        <div className="mt-5">
          <svg viewBox="0 0 100 100" role="img" aria-label="Daily public page views chart" className="h-56 w-full overflow-visible">
            <defs>
              <linearGradient id="analyticsLine" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#B99B55" />
                <stop offset="100%" stopColor="#E8D69A" />
              </linearGradient>
            </defs>
            <path d="M0 92H100" stroke="rgba(42,33,22,0.16)" strokeWidth="1" />
            <polyline fill="none" points={points.join(" ")} stroke="url(#analyticsLine)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
            {series.map((point, index) => {
              const x = series.length <= 1 ? 0 : (index / (series.length - 1)) * 100;
              const ctaHeight = Math.min(26, point.ctaClicks * 3);
              const shareHeight = Math.min(26, point.shares * 3);
              return (
                <g key={point.dayKey}>
                  <rect x={Math.max(0, x - 1.5)} y={92 - ctaHeight} width="2" height={ctaHeight} rx="1" fill="#11100D" opacity="0.74" />
                  <rect x={Math.min(98, x + 1.2)} y={92 - shareHeight} width="2" height={shareHeight} rx="1" fill="#CBB992" opacity="0.84" />
                  {index === 0 || index === series.length - 1 ? (
                    <text x={x} y="100" textAnchor={index === 0 ? "start" : "end" } fontSize="3.5" fill="#7B7468">
                      {point.dayKey.slice(5)}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

export function AnalyticsBreakdown<T extends string>({
  title,
  counts,
  emptyLabel = "No signal yet"
}: {
  title: string;
  counts: AnalyticsCounterMap<T>;
  emptyLabel?: string;
}) {
  const entries = Object.entries(counts)
    .map(([key, value]) => ({ key, value: Number(value || 0) }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const max = Math.max(...entries.map((entry) => entry.value), 1);

  return (
    <div className="rounded-[1.25rem] border border-[var(--border)] bg-white/45 p-5">
      <h3 className="font-display text-2xl font-semibold text-[var(--foreground)]">{title}</h3>
      <div className="mt-4 grid gap-3">
        {entries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-4 text-sm text-[var(--muted)]">{emptyLabel}</p>
        ) : (
          entries.map((entry) => (
            <div key={entry.key}>
              <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold capitalize text-[var(--foreground)]">{entry.key}</span>
                <span className="text-[var(--muted)]">{entry.value}</span>
              </div>
              <div className="h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
                <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${(entry.value / max) * 100}%` }} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function RatePill({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(185,155,85,0.25)] bg-[rgba(236,215,163,0.28)] px-3 py-1 text-xs font-semibold text-[var(--gold-deep)]">
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      {label}: {value}%
    </span>
  );
}
