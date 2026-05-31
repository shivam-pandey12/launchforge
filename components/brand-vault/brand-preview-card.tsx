"use client";

/* eslint-disable @next/next/no-img-element */

import { ExternalLink, Hash, Megaphone } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { getContrastWarning } from "@/lib/brand-vault/contrast";
import type { BrandVaultFormValues, BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";

type PreviewValues = BrandVaultFormValues | BrandVaultProfile;

function LogoPreview({
  logoUrl,
  projectName
}: {
  logoUrl: string;
  projectName: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = projectName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-3xl border border-[rgba(185,155,85,0.28)] bg-[rgba(236,215,163,0.32)] font-display text-2xl font-semibold text-[var(--foreground)]">
      {logoUrl && !failed ? (
        <img
          src={logoUrl}
          alt={`${projectName} logo`}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials || "LF"
      )}
    </div>
  );
}

export function BrandPreviewCard({
  project,
  values
}: {
  project: LaunchProject;
  values: PreviewValues;
}) {
  const tagline = values.taglineVariants[0] || project.tagline || "Prepare your launch before the world sees it.";
  const hashtags = values.defaultHashtags.slice(0, 4);
  const contrastWarning = getContrastWarning(values.textColor, values.backgroundColor);

  return (
    <div
      className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[rgba(255,248,236,0.92)] p-5 shadow-[0_24px_80px_rgba(42,33,22,0.08)]"
      style={{ color: values.textColor }}
    >
      <div
        className="rounded-[1.5rem] border border-[rgba(185,155,85,0.22)] p-5"
        style={{ background: values.backgroundColor }}
      >
        <div className="flex items-start gap-4">
          <LogoPreview logoUrl={values.logoUrl} projectName={project.projectName} />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">{values.brandTone}</Badge>
              <Badge variant="soft">{values.visualStyle}</Badge>
            </div>
            <h3 className="mt-4 font-display text-3xl font-semibold" style={{ color: values.textColor }}>
              {project.projectName}
            </h3>
            <p className="mt-2 text-sm leading-6" style={{ color: values.textColor }}>
              {tagline}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-5">
          {[
            values.primaryColor,
            values.secondaryColor,
            values.accentColor,
            values.backgroundColor,
            values.textColor
          ].map((color) => (
            <span
              key={color}
              className="h-12 rounded-2xl border border-[rgba(42,33,22,0.16)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              style={{ background: color }}
              title={color}
            />
          ))}
        </div>

        {contrastWarning ? (
          <p className="mt-4 rounded-2xl border border-[rgba(185,130,48,0.24)] bg-[rgba(236,187,102,0.13)] p-3 text-xs font-semibold leading-5 text-[#7a5620]">
            {contrastWarning}
          </p>
        ) : null}

        <div className="mt-6 rounded-[1.25rem] border border-[rgba(42,33,22,0.12)] bg-white/48 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
            <Megaphone className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
            Mini launch card
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            {values.longDescription || project.description || "Your saved brand profile will power launch copy and visuals in later phases."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
              style={{ background: values.accentColor, color: values.primaryColor }}
            >
              {values.defaultCta || "Visit project"}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </span>
            {hashtags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white/62 px-3 py-2 text-sm text-[var(--foreground)]">
                <Hash className="h-3.5 w-3.5 text-[var(--gold-deep)]" aria-hidden="true" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
