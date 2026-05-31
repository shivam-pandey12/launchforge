"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { ArrowRight, Palette } from "lucide-react";
import { useState } from "react";
import { BrandStatusBadge } from "@/components/brand-vault/brand-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";

function paletteFromProfile(profile?: BrandVaultProfile | null) {
  return profile
    ? [profile.primaryColor, profile.secondaryColor, profile.accentColor, profile.backgroundColor, profile.textColor]
    : ["#11100D", "#F7F1E6", "#D6B76A", "#FFF8EC", "#111111"];
}

export function ProjectBrandCard({
  project,
  profile
}: {
  project: LaunchProject;
  profile?: BrandVaultProfile | null;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const initials = project.projectName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const palette = paletteFromProfile(profile);

  return (
    <Card className="p-6 hover:-translate-y-1 hover:bg-white/72">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-3xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] font-display text-xl font-semibold text-[var(--foreground)]">
            {profile?.logoUrl && !logoFailed ? (
              <img
                src={profile.logoUrl}
                alt={`${project.projectName} logo`}
                className="h-full w-full object-cover"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              initials || "LF"
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <Badge variant="soft">{project.projectType}</Badge>
              <Badge variant="outline">{project.status}</Badge>
            </div>
            <h2 className="mt-3 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
              {project.projectName}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {profile ? `${profile.brandTone} tone · ${profile.visualStyle}` : "No saved Brand Vault profile yet."}
            </p>
          </div>
        </div>
        <BrandStatusBadge profile={profile} />
      </div>

      <div className="mt-5 grid grid-cols-5 gap-2">
        {palette.map((color, index) => (
          <span
            key={`${color}-${index}`}
            className="h-10 rounded-2xl border border-[var(--border)]"
            style={{ background: color }}
            title={color}
          />
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Completion</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
            {profile ? `${profile.completionScore}%` : "0%"}
          </p>
          <div className="mt-3 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
            <div
              className="h-full rounded-full bg-[var(--gold)]"
              style={{ width: `${profile?.completionScore || 0}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Last updated</p>
          <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
            {profile ? formatFirestoreDate(profile.updatedAt, "Recently") : "Not configured"}
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">{profile?.completionLevel || "Empty"}</p>
        </div>
      </div>

      <Link
        href={`/dashboard/projects/${project.id}/brand-vault`}
        className="premium-focus mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
      >
        <Palette className="h-4 w-4" aria-hidden="true" />
        Open Brand Vault
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
