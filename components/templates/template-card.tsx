"use client";

import { LockKeyhole, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { planLabel } from "@/lib/templates/access";
import type { TemplateMetadata } from "@/lib/templates/types";
import { cn } from "@/lib/utils";

export function TemplateCard({
  template,
  locked,
  active,
  actionLabel,
  onAction,
  compact = false
}: {
  template: TemplateMetadata;
  locked?: boolean;
  active?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}) {
  return (
    <article
      className={cn(
        "rounded-[1.35rem] border p-4 transition",
        active
          ? "border-[rgba(185,155,85,0.5)] bg-[rgba(236,215,163,0.24)] shadow-[0_18px_42px_rgba(155,113,48,0.12)]"
          : "border-[var(--border)] bg-white/48 hover:bg-white/72",
        locked ? "opacity-95" : ""
      )}
    >
      <div
        className={cn(
          "rounded-[1rem] border p-3",
          template.module === "launch-studio" || template.visualStyle === "Midnight Gold"
            ? "border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.82)] text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]"
            : "border-[rgba(185,155,85,0.18)] bg-[rgba(236,215,163,0.16)] text-[var(--foreground)]"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.24)] text-[var(--gold-deep)]">
            {locked ? <LockKeyhole className="h-4 w-4" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          </span>
          <div className="flex flex-wrap justify-end gap-1">
            {template.isNew ? <Badge variant="gold">New</Badge> : null}
            {template.isFeatured ? <Badge variant="soft">Featured</Badge> : null}
            <Badge variant={template.planRequired === "free" ? "outline" : "gold"}>
              {template.planRequired === "free" ? "Free" : planLabel(template.planRequired)}
            </Badge>
          </div>
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] opacity-75">{template.module.replace("-", " ")}</p>
        <p className={cn("mt-2 font-display font-semibold", compact ? "text-2xl" : "text-3xl")}>{template.title}</p>
      </div>
      <div className="mt-4">
        {compact && onAction && actionLabel ? (
          <Button type="button" size="sm" variant={locked ? "secondary" : "primary"} className="mb-3 w-full" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{template.category}</Badge>
          {template.tone ? <Badge variant="soft">{template.tone}</Badge> : null}
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{template.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {template.tags.slice(0, compact ? 3 : 5).map((tag) => (
            <span key={tag} className="rounded-full bg-white/62 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
              {tag}
            </span>
          ))}
        </div>
        {locked ? (
          <p className="mt-3 text-xs font-semibold text-[var(--gold-deep)]">
            Preview-only on your current plan.
          </p>
        ) : null}
        {!compact && onAction && actionLabel ? (
          <Button type="button" size="sm" variant={locked ? "secondary" : "primary"} className="mt-4 w-full" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </article>
  );
}
