"use client";

import { useMemo, useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { canUseTemplate, planLabel } from "@/lib/templates/access";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { filterTemplates, uniqueTemplateValues } from "@/lib/templates/search";
import { launchTemplates } from "@/lib/launch-studio/templates";
import type { LaunchDesignFormat, LaunchTemplateKey } from "@/lib/launch-studio/types";
import type { UserProfile } from "@/types/user";
import { cn } from "@/lib/utils";

export function TemplateSelector({
  value,
  format,
  onChange,
  profile
}: {
  value: LaunchTemplateKey;
  format: LaunchDesignFormat;
  onChange: (templateKey: LaunchTemplateKey) => void;
  profile: UserProfile | null | undefined;
}) {
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<"all" | "free" | "pro" | "studio">("all");
  const [category, setCategory] = useState("all");
  const metadata = useMemo(
    () => launchTemplates.map((template) => getTemplateMetadata(template.templateKey, "launch-studio") || legacyTemplateMetadata(template.templateKey, "launch-studio")),
    []
  );
  const categories = useMemo(() => uniqueTemplateValues(metadata, (template) => template.category), [metadata]);
  const visibleTemplates = useMemo(
    () => filterTemplates(metadata, { query, planRequired: plan, category, module: "launch-studio" }),
    [category, metadata, plan, query]
  );

  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-[1fr_0.45fr_0.45fr]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search template packs" className="pl-10" />
        </label>
        <Select value={plan} onChange={(event) => setPlan(event.target.value as typeof plan)} aria-label="Filter Launch Studio template plan">
          <option value="all">All plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="studio">Studio</option>
        </Select>
        <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter Launch Studio template category">
          <option value="all">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </Select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {visibleTemplates.map((templateMeta) => {
          const template = launchTemplates.find((item) => item.templateKey === templateMeta.templateKey);
          if (!template) return null;
          const active = value === template.templateKey;
          const supported = template.supportedFormats.includes(format);
          const locked = !canUseTemplate(templateMeta, profile);
          return (
            <button
              key={template.templateKey}
              type="button"
              onClick={() => onChange(template.templateKey)}
              className={cn(
                "premium-focus rounded-[1.1rem] border p-4 text-left transition",
                active
                  ? "border-[rgba(185,155,85,0.42)] bg-[rgba(236,215,163,0.26)] shadow-[0_14px_38px_rgba(155,113,48,0.12)]"
                  : "border-[var(--border)] bg-white/45 hover:bg-white/72"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.22)] text-[var(--gold-deep)]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap justify-end gap-1">
                  {active ? <Check className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" /> : null}
                  {templateMeta.isNew ? <Badge variant="gold">New</Badge> : null}
                  {templateMeta.isFeatured ? <Badge variant="soft">Featured</Badge> : null}
                  <Badge variant={locked ? "outline" : "soft"}>{locked ? `${planLabel(templateMeta.planRequired)} locked` : planLabel(templateMeta.planRequired)}</Badge>
                </div>
              </div>
              <p className="mt-4 font-semibold text-[var(--foreground)]">{template.title}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{template.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {template.previewTags.slice(0, 3).map((tag) => (
                  <span key={tag} className="rounded-full bg-white/62 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                    {tag}
                  </span>
                ))}
                {!supported ? (
                  <span className="rounded-full bg-[rgba(185,155,85,0.14)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--gold-deep)]">
                    adapts
                  </span>
                ) : null}
              </div>
              {locked ? <p className="mt-3 text-xs font-semibold text-[var(--gold-deep)]">Preview-only. Save/export unlocks on {planLabel(templateMeta.planRequired)}.</p> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
