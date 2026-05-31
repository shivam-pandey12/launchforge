"use client";

import { motion } from "framer-motion";
import { Check, ChevronDown, Clock, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatFirestoreDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { ChecklistItem } from "@/lib/checklists/types";

export function ChecklistItemCard({
  item,
  busy,
  onToggle
}: {
  item: ChecklistItem;
  busy: boolean;
  onToggle: (completed: boolean) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.article
      layout
      className={cn(
        "rounded-[1.35rem] border p-5 shadow-[0_18px_55px_rgba(42,33,22,0.06)] transition",
        item.completed
          ? "border-[rgba(95,127,70,0.24)] bg-[rgba(255,250,241,0.6)]"
          : item.critical
            ? "border-[rgba(199,156,69,0.34)] bg-[rgba(236,215,163,0.2)]"
            : "border-[var(--border)] bg-white/58"
      )}
    >
      <div className="flex gap-4">
        <button
          type="button"
          className={cn(
            "premium-focus mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition",
            item.completed
              ? "border-[rgba(95,127,70,0.35)] bg-[rgba(95,127,70,0.16)] text-[var(--success)]"
              : "border-[rgba(199,156,69,0.32)] bg-white/62 text-transparent hover:text-[var(--gold-deep)]"
          )}
          onClick={() => onToggle(!item.completed)}
          disabled={busy}
          aria-pressed={item.completed}
          aria-label={`${item.completed ? "Mark incomplete" : "Mark complete"}: ${item.title}`}
        >
          <Check className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <Badge variant="soft">{item.category}</Badge>
            {item.required ? <Badge variant="outline">Required</Badge> : null}
            {item.critical && !item.completed ? <Badge variant="gold">Critical</Badge> : null}
            <Badge variant={item.completed ? "soft" : "outline"}>{item.difficulty}</Badge>
          </div>
          <h3 className={cn("mt-4 font-display text-2xl font-semibold text-[var(--foreground)]", item.completed && "opacity-70")}>
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-[var(--muted)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/45 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-[var(--gold-deep)]" aria-hidden="true" />
              {item.points} pts
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/45 px-3 py-1">
              <Clock className="h-3.5 w-3.5 text-[var(--gold-deep)]" aria-hidden="true" />
              {item.estimatedTime}
            </span>
            <span className="rounded-full bg-white/45 px-3 py-1">{item.phase}</span>
            {item.completed ? (
              <span className="rounded-full bg-[rgba(95,127,70,0.1)] px-3 py-1 text-[var(--success)]">
                Completed {formatFirestoreDate(item.completedAt, "recently")}
              </span>
            ) : null}
          </div>
          <div className="mt-4">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((value) => !value)}>
              Details
              <ChevronDown className={cn("h-4 w-4 transition", open && "rotate-180")} aria-hidden="true" />
            </Button>
          </div>
          {open ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 grid gap-3 overflow-hidden sm:grid-cols-2"
            >
              <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">Why this matters</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.helpText}</p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">How to complete</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.howToComplete}</p>
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
