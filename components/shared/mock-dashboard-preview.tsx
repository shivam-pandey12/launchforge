"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, CircleAlert, FileBarChart2, HeartPulse, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function MockDashboardPreview({ compact = false }: { compact?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
      className="glass-panel relative overflow-hidden rounded-[2rem] bg-[rgba(255,248,236,0.9)] p-4 shadow-[0_28px_90px_rgba(42,33,22,0.11)] sm:p-5"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(185,155,85,0.55)] to-transparent" />
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Launch control</p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--foreground)]">Example SaaS Launch</h3>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Badge variant="gold">Live foundation</Badge>
          <Badge variant="soft">Health 82/100</Badge>
        </div>
      </div>

      <div className="grid gap-4 pt-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--muted)]">Launch health</p>
            <ArrowUpRight className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          </div>
          <div className="mt-5 flex items-end gap-2">
            <span className="font-display text-6xl font-semibold leading-none text-[var(--foreground)]">78</span>
            <span className="pb-2 text-[var(--muted)]">/100</span>
          </div>
          <div className="mt-5 h-3 rounded-full bg-[rgba(42,33,22,0.08)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "78%" }}
              transition={{ duration: 0.9, delay: 0.25 }}
              className="h-full rounded-full bg-[var(--gold)]"
            />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {["SEO", "Legal", "Mobile", "Launch Day"].map((item, index) => (
              <div key={item} className="rounded-2xl border border-[var(--border)] bg-[rgba(255,252,245,0.72)] p-3">
                <p className="text-xs font-semibold text-[var(--muted)]">{item}</p>
                <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">{index === 1 ? "24%" : `${82 - index * 7}%`}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[rgba(255,252,245,0.72)] px-3 py-2 text-sm font-semibold text-[var(--foreground)]">
            <HeartPulse className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
            Radar 78 · Audit 84 · Brand 76
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--muted)]">Checklist progress</p>
                <h4 className="mt-1 text-xl font-semibold text-[var(--foreground)]">21/34 complete</h4>
              </div>
              <CheckCircle2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Risk", "Medium Risk"],
                ["Confidence", "Strong"],
                ["Blockers", "2 critical"]
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[var(--border)] bg-[rgba(255,252,245,0.72)] px-3 py-2">
                  <p className="text-xs font-semibold text-[var(--muted)]">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--foreground)]">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.4rem] border border-[rgba(185,130,48,0.24)] bg-[rgba(236,187,102,0.12)] p-4">
              <CircleAlert className="h-5 w-5 text-[#8b5f18]" aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold text-[#7a4b12]">Top recommendation</p>
              <h4 className="mt-1 text-lg font-semibold text-[var(--foreground)]">Finish legal basics before public promotion.</h4>
              <div className="mt-4 rounded-2xl border border-[rgba(185,130,48,0.18)] bg-white/52 px-3 py-2 text-sm text-[var(--muted)]">
                Related to Privacy Policy and Terms.
              </div>
            </div>
            <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4">
              <FileBarChart2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold text-[var(--muted)]">Report preview</p>
              <h4 className="mt-1 text-lg font-semibold text-[var(--foreground)]">View readiness report</h4>
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[rgba(255,252,245,0.72)] px-3 py-2 text-sm text-[var(--foreground)]">
                <ShieldCheck className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
                Print and copy summary
              </div>
            </div>
          </div>
        </div>
      </div>

      {!compact ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {["SaaS", "Launch Radar", "Reports", "Manual tracking"].map((chip) => (
            <span key={chip} className="rounded-full border border-[var(--border)] bg-white/58 px-3 py-1 text-xs font-semibold text-[var(--muted)]">
              {chip}
            </span>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}
