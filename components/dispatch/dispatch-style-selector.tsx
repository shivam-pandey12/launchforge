"use client";

import { Check, LockKeyhole } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { canUseTemplate, planLabel } from "@/lib/templates/access";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { dispatchStylePresets, type DispatchStyleKey } from "@/lib/dispatch/styles";
import type { UserProfile } from "@/types/user";
import { cn } from "@/lib/utils";

export function DispatchStyleSelector({
  value,
  onChange,
  profile
}: {
  value: DispatchStyleKey;
  onChange: (styleKey: DispatchStyleKey) => void;
  profile: UserProfile | null | undefined;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {dispatchStylePresets.map((style) => {
        const active = value === style.styleKey;
        const metadata = getTemplateMetadata(style.styleKey, "dispatch-page") || legacyTemplateMetadata(style.styleKey, "dispatch-page");
        const locked = !canUseTemplate(metadata, profile);
        return (
          <button
            key={style.styleKey}
            type="button"
            onClick={() => onChange(style.styleKey)}
            className={cn(
              "premium-focus rounded-[1.1rem] border p-4 text-left transition",
              active
                ? "border-[rgba(185,155,85,0.42)] bg-[rgba(236,215,163,0.25)] shadow-[0_14px_38px_rgba(155,113,48,0.12)]"
                : "border-[var(--border)] bg-white/45 hover:bg-white/72"
            )}
          >
            <div
              className={cn(
                "rounded-2xl border p-4",
                style.previewTone === "dark"
                  ? "border-[rgba(236,215,163,0.18)] bg-[var(--midnight)] text-[#fff8ec]"
                  : "border-[rgba(185,155,85,0.18)] bg-[rgba(255,248,236,0.72)] text-[var(--foreground)]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] opacity-75">{style.category}</span>
                {active ? <Check className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" /> : locked ? <LockKeyhole className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" /> : null}
              </div>
              <p className="mt-5 font-display text-2xl font-semibold">{style.title}</p>
              <div className="mt-4 grid gap-2">
                <span className="h-2 rounded-full bg-[var(--gold-soft)]" />
                <span className="h-2 w-3/4 rounded-full bg-current opacity-15" />
              </div>
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">{style.visualStyle}</p>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{style.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {style.isNew ? <Badge variant="gold">New</Badge> : null}
              {style.isFeatured ? <Badge variant="soft">Featured</Badge> : null}
              <Badge variant={locked ? "outline" : "soft"}>{locked ? `${planLabel(style.planRequired)} locked` : planLabel(style.planRequired)}</Badge>
            </div>
          </button>
        );
      })}
    </div>
  );
}
