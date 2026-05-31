"use client";

import Link from "next/link";
import { CheckCircle2, CircleDot, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/constants";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";
import type { UserProfile } from "@/types/user";

type CountSummary = { savedCount?: number; exportedCount?: number };
type DispatchSummary = { settings?: { isPublic?: boolean } | null };

type SetupItem = {
  key: string;
  label: string;
  done: boolean;
  href: string;
};

export function buildSetupItems({
  projects,
  brandProfiles,
  captionSummaries,
  designSummaries,
  dispatchSummaries,
  profile
}: {
  projects: LaunchProject[];
  brandProfiles: Record<string, BrandVaultProfile | null | undefined>;
  captionSummaries: Record<string, CountSummary | undefined>;
  designSummaries: Record<string, CountSummary | undefined>;
  dispatchSummaries: Record<string, DispatchSummary | undefined>;
  profile: UserProfile | null | undefined;
}): SetupItem[] {
  const hasProject = projects.length > 0;
  const firstProject = projects[0];
  const hasRadar = projects.some((project) => project.checklistTotalCount > 0);
  const completedFive = projects.some((project) => project.checklistCompletedCount >= 5);
  const hasBrandBasics = projects.some((project) => (brandProfiles[project.id]?.completionScore || 0) >= 31);
  const hasCaption = projects.some((project) => (captionSummaries[project.id]?.savedCount || 0) >= 1);
  const hasDesignOrExport = projects.some((project) => (designSummaries[project.id]?.savedCount || 0) >= 1 || (designSummaries[project.id]?.exportedCount || 0) >= 1);
  const hasDispatchPublic = projects.some((project) => Boolean(dispatchSummaries[project.id]?.settings?.isPublic));
  const hasAudit = projects.some((project) => Boolean(project.latestAuditId));

  return [
    { key: "project", label: "Create a launch project", done: hasProject, href: routes.newProject },
    { key: "radar", label: "Generate Launch Radar", done: hasRadar, href: firstProject ? `/dashboard/projects/${firstProject.id}/launch-radar` : routes.launchRadar },
    { key: "checklist", label: "Complete 5 checklist items", done: completedFive, href: firstProject ? `/dashboard/projects/${firstProject.id}/launch-radar` : routes.launchRadar },
    { key: "brand", label: "Fill Brand Vault basics", done: hasBrandBasics, href: firstProject ? `/dashboard/projects/${firstProject.id}/brand-vault` : routes.brandVault },
    { key: "caption", label: "Save 1 caption", done: hasCaption, href: firstProject ? `/dashboard/projects/${firstProject.id}/captions` : routes.captions },
    { key: "design", label: "Create or export 1 design", done: hasDesignOrExport, href: firstProject ? `/dashboard/projects/${firstProject.id}/launch-studio` : routes.launchStudio },
    { key: "dispatch", label: "Enable a Dispatch public page", done: hasDispatchPublic, href: firstProject ? `/dashboard/projects/${firstProject.id}/dispatch` : routes.dispatch },
    { key: "audit", label: "Run first Auto Website Audit", done: hasAudit, href: firstProject ? `/dashboard/projects/${firstProject.id}/audit` : routes.audits },
    { key: "health", label: "View Launch Health", done: Boolean(profile?.onboardingCompleted), href: firstProject ? `/dashboard/projects/${firstProject.id}/health` : routes.launchHealth }
  ];
}

export function GettingStartedCard({
  projects,
  brandProfiles,
  captionSummaries,
  designSummaries,
  dispatchSummaries,
  profile
}: {
  projects: LaunchProject[];
  brandProfiles: Record<string, BrandVaultProfile | null | undefined>;
  captionSummaries: Record<string, CountSummary | undefined>;
  designSummaries: Record<string, CountSummary | undefined>;
  dispatchSummaries: Record<string, DispatchSummary | undefined>;
  profile: UserProfile | null | undefined;
}) {
  const items = buildSetupItems({ projects, brandProfiles, captionSummaries, designSummaries, dispatchSummaries, profile });
  const completed = items.filter((item) => item.done).length;
  const progress = Math.round((completed / items.length) * 100);
  const next = items.find((item) => !item.done) || items[items.length - 1];

  if (profile?.onboardingCompleted && progress >= 100) return null;

  return (
    <Card className="border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.92)] p-5 shadow-[0_20px_70px_rgba(42,33,22,0.08)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Badge variant="gold">Beta setup guide</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Getting started with LaunchForge</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
            This checklist only advances from real project data. Use it to walk from first project to Launch Health without guessing what to try next.
          </p>
        </div>
        <div className="min-w-44 rounded-[1.2rem] border border-[var(--border)] bg-white/56 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Progress</p>
          <p className="mt-2 font-display text-4xl font-semibold text-[var(--foreground)]">{progress}%</p>
          <div className="mt-3 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
            <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="premium-focus flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white/48 p-3 text-sm font-semibold transition hover:bg-white/75"
          >
            {item.done ? <CheckCircle2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" /> : <CircleDot className="h-5 w-5 text-[var(--muted)]" aria-hidden="true" />}
            <span className={item.done ? "text-[var(--foreground)]" : "text-[var(--muted)]"}>{item.label}</span>
          </Link>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-3 rounded-[1.2rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.22)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-sm leading-6 text-[var(--muted)]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
          Next recommended action: <span className="font-semibold text-[var(--foreground)]">{next.label}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={next.href} className={buttonVariants({ variant: "primary", size: "sm" })}>Continue setup</Link>
          <Link href={routes.onboarding} className={buttonVariants({ variant: "secondary", size: "sm" })}>Open onboarding</Link>
        </div>
      </div>
    </Card>
  );
}
