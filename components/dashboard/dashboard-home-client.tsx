"use client";

import Link from "next/link";
import { Activity, BarChart3, CircleAlert, ClipboardCheck, FileBarChart2, FileText, FolderPlus, Globe2, HeartPulse, ImageIcon, Layers3, LayoutTemplate, Palette, Radar, RadioTower, Users } from "lucide-react";
import { HealthLevelBadge, HealthRiskBadge } from "@/components/launch-health/health-badges";
import { ConfidenceBadge, RiskBadge } from "@/components/reports/risk-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { GettingStartedCard } from "@/components/onboarding/getting-started-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";
import { useAuditSummaries, sortProjectsByAuditAttention } from "@/hooks/use-audit-summaries";
import { useAnalyticsSummaries } from "@/hooks/use-analytics-summaries";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { useWorkspace } from "@/hooks/use-workspace";
import { routes } from "@/lib/constants";
import { formatFirestoreDate } from "@/lib/date";
import { generateLaunchHealthReport, launchHealthRiskRank } from "@/lib/launch-health/generate-report";
import { dashboardPreviews } from "@/lib/mock-data";
import { generateProjectReportSummary } from "@/lib/reports/generate-report";
import { getConfidenceLabel, riskLevelRank } from "@/lib/reports/scoring";
import { templateRegistry } from "@/lib/templates/registry";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";

export function DashboardHomeClient() {
  const { profile } = useAuth();
  const { projects, loading } = useUserProjects();
  const { workspace, members, invitations } = useWorkspace();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries: captionSummaries } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries } = useLaunchDesignSummaries(projects);
  const { summaries: dispatchSummaries } = useDispatchSummaries(projects);
  const analyticsSummary = useAnalyticsSummaries(projects);
  const { auditedCount, averageScore: averageAuditScore, criticalIssues: auditCriticalIssues } = useAuditSummaries(projects);
  const averageReadiness =
    projects.length > 0
      ? Math.round(
          projects.reduce((total, project) => total + project.launchReadinessScore, 0) /
            projects.length
        )
      : 0;
  const pendingTasks = projects.reduce(
    (total, project) =>
      total + Math.max(project.checklistTotalCount - project.checklistCompletedCount, 0),
    0
  );
  const criticalBlockers = projects.reduce(
    (total, project) => total + project.checklistCriticalMissingCount,
    0
  );
  const reportSummaries = projects.map(generateProjectReportSummary);
  const savedBrandProfiles = projects
    .map((project) => brandProfiles[project.id])
    .filter((brandProfile): brandProfile is BrandVaultProfile => Boolean(brandProfile));
  const configuredBrandProfiles = savedBrandProfiles.filter((brandProfile) => brandProfile.completionScore >= 56);
  const missingBrandProfiles = Math.max(projects.length - configuredBrandProfiles.length, 0);
  const averageBrandCompletion =
    savedBrandProfiles.length > 0
      ? Math.round(savedBrandProfiles.reduce((total, brandProfile) => total + brandProfile.completionScore, 0) / savedBrandProfiles.length)
      : 0;
  const averageConfidence = getConfidenceLabel(averageReadiness);
  const totalSavedCaptions = projects.reduce((total, project) => total + (captionSummaries[project.id]?.savedCount || 0), 0);
  const totalCaptionCopies = projects.reduce((total, project) => total + (captionSummaries[project.id]?.copiedCount || 0), 0);
  const latestCaption = projects
    .map((project) => captionSummaries[project.id]?.latestCaption || null)
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.updatedAt || a?.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.updatedAt || b?.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })[0];
  const totalSavedDesigns = projects.reduce((total, project) => total + (designSummaries[project.id]?.savedCount || 0), 0);
  const totalDesignExports = projects.reduce((total, project) => total + (designSummaries[project.id]?.exportedCount || 0), 0);
  const availableTemplates = templateRegistry.length;
  const premiumTemplates = templateRegistry.filter((template) => template.planRequired !== "free").length;
  const latestDesign = projects
    .map((project) => designSummaries[project.id]?.latestDesign || null)
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.updatedAt || a?.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.updatedAt || b?.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })[0];
  const publicDispatchProjects = projects.filter((project) => dispatchSummaries[project.id]?.settings?.isPublic).length;
  const totalPublishedDispatchPosts = projects.reduce((total, project) => total + (dispatchSummaries[project.id]?.publishedCount || 0), 0);
  const totalDraftDispatchPosts = projects.reduce((total, project) => total + (dispatchSummaries[project.id]?.draftCount || 0), 0);
  const latestDispatchPost = projects
    .map((project) => dispatchSummaries[project.id]?.latestPost || null)
    .filter(Boolean)
    .sort((a, b) => {
      const aTime = (a?.updatedAt || a?.createdAt)?.toDate().getTime() || 0;
      const bTime = (b?.updatedAt || b?.createdAt)?.toDate().getTime() || 0;
      return bTime - aTime;
    })[0];
  const attentionReports = [...reportSummaries]
    .sort((a, b) => {
      if (riskLevelRank[a.riskLevel] !== riskLevelRank[b.riskLevel]) {
        return riskLevelRank[a.riskLevel] - riskLevelRank[b.riskLevel];
      }

      if (a.criticalMissingCount !== b.criticalMissingCount) {
        return b.criticalMissingCount - a.criticalMissingCount;
      }

      return a.overallScore - b.overallScore;
    })
    .slice(0, 3);
  const highestRiskReport = attentionReports[0];
  const highestAuditRiskProject = sortProjectsByAuditAttention(projects).find((project) => project.latestAuditId);
  const healthReports = projects.map((project) => {
    const designSummary = designSummaries[project.id];
    const dispatchSummary = dispatchSummaries[project.id];
    return generateLaunchHealthReport({
      project,
      brandScore: brandProfiles[project.id]?.completionScore || 0,
      savedCaptionCount: captionSummaries[project.id]?.savedCount || 0,
      savedDesignCount: designSummary?.savedCount || 0,
      exportedDesignCount: designSummary?.exportedCount || 0,
      dispatchSettingsSaved: Boolean(dispatchSummary?.settings),
      dispatchPublic: Boolean(dispatchSummary?.settings?.isPublic),
      publishedDispatchCount: dispatchSummary?.publishedCount || 0
    });
  });
  const averageHealth =
    healthReports.length > 0
      ? Math.round(healthReports.reduce((total, report) => total + report.score, 0) / healthReports.length)
      : 0;
  const launchReadyHealthCount = healthReports.filter(
    (report) => report.level === "Launch Ready" || report.level === "Launch System Strong"
  ).length;
  const healthAttentionReports = [...healthReports]
    .sort((a, b) => {
      if (launchHealthRiskRank[a.risk] !== launchHealthRiskRank[b.risk]) {
        return launchHealthRiskRank[a.risk] - launchHealthRiskRank[b.risk];
      }

      return a.score - b.score;
    })
    .slice(0, 3);
  const highestHealthRiskReport = healthAttentionReports[0];

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Launch control room"
        title={`Welcome${profile?.name ? `, ${profile.name.split(" ")[0]}` : " to LaunchForge"}`}
        description="Your launch control room is connected. Create a project to start preparing your next release."
        ctaLabel="Create your first project"
        ctaHref={routes.newProject}
      />

      <GettingStartedCard
        projects={projects}
        brandProfiles={brandProfiles}
        captionSummaries={captionSummaries}
        designSummaries={designSummaries}
        dispatchSummaries={dispatchSummaries}
        profile={profile}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Dashboard stats">
        <StatCard label="Launch health" value={`${averageHealth}%`} icon={HeartPulse} hint="Combined private launch system score." />
        <StatCard label="Launch readiness" value={`${averageReadiness}%`} icon={ClipboardCheck} hint="Average across active projects." />
        <StatCard label="Active projects" value={loading ? "..." : String(projects.length)} icon={Layers3} hint="Firestore-backed projects." />
        <StatCard label="Critical blockers" value={String(criticalBlockers)} icon={CircleAlert} hint="Manual Launch Radar blockers." />
        <StatCard
          label="Pending tasks"
          value={pendingTasks ? String(pendingTasks) : "0"}
          icon={Radar}
          hint={pendingTasks ? "From generated checklists." : "Generate Launch Radar to track tasks."}
        />
      </section>

      {projects.length > 0 ? (
        <section className="grid gap-5 xl:grid-cols-3">
          <Card className="border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.92)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Launch Health</p>
                <h2 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">{averageHealth}% average</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {launchReadyHealthCount} projects are Launch Ready or stronger across Radar, audit, brand, copy, visuals, Dispatch, and profile completeness.
            </p>
            {highestHealthRiskReport ? (
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                Highest health risk: {highestHealthRiskReport.projectName} · {highestHealthRiskReport.risk}
              </p>
            ) : null}
              </div>
              <HeartPulse className="h-6 w-6 text-[var(--gold-deep)]" aria-hidden="true" />
            </div>
            <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${averageHealth}%` }} />
            </div>
            <Link href={routes.launchHealth} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Launch Health
            </Link>
          </Card>
          <Card className="border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.92)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Launch confidence</p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">{averageReadiness}% average</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {averageConfidence} across active projects, calculated from stored Launch Radar readiness.
            </p>
            <div className="mt-5">
              <ConfidenceBadge confidence={averageConfidence} />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Highest Risk Project
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {highestRiskReport?.projectName || "No risk yet"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {highestRiskReport
                    ? `${highestRiskReport.criticalMissingCount} critical blockers · ${highestRiskReport.pendingCount} pending checklist items`
                    : "Create a project and generate Launch Radar to see risk analysis."}
                </p>
              </div>
              {highestRiskReport ? <RiskBadge risk={highestRiskReport.riskLevel} /> : null}
            </div>
            <Link href={routes.reports} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
              Open reports
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Brand Vault
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {averageBrandCompletion}% average
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {configuredBrandProfiles.length} configured · {missingBrandProfiles} needing setup
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${averageBrandCompletion}%` }} />
            </div>
            <Link href={routes.brandVault} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Brand Vault
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Caption Studio
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {totalSavedCaptions} saved
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {totalCaptionCopies} copies · {latestCaption?.title || "No recent caption"}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.captions} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Caption Studio
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Launch Studio
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {totalSavedDesigns} saved
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {totalDesignExports} exports · {latestDesign?.title || "No recent design"}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.launchStudio} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Launch Studio
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Template Library
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {availableTemplates} templates
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {premiumTemplates} Pro/Studio packs across captions, visuals, Dispatch pages, and posts.
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <LayoutTemplate className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.templates} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Browse templates
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Website Audits
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {averageAuditScore}% average
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {auditedCount} audited · {auditCriticalIssues} critical website issues
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <Globe2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            {highestAuditRiskProject ? (
              <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                Highest website risk: {highestAuditRiskProject.projectName} · {highestAuditRiskProject.latestAuditScore}/100
              </p>
            ) : null}
            <Link href={routes.audits} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Website Audits
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Dispatch
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {totalPublishedDispatchPosts} published
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {publicDispatchProjects} public projects · {totalDraftDispatchPosts} drafts · {latestDispatchPost?.title || "No recent update"}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <RadioTower className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.dispatch} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              Open Dispatch
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Analytics
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {analyticsSummary.totals.totalViews} views
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {analyticsSummary.totals.ctaClicks} CTA clicks · {analyticsSummary.totals.shareActions} share/copy actions
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.analytics} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Analytics
            </Link>
          </Card>
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                  Team / Client Mode
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                  {members.filter((member) => member.status === "active").length || 1} members
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {invitations.filter((invite) => invite.status === "pending").length} pending invites · {workspace?.name || "Personal workspace"}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <Link href={routes.team} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Manage Team
            </Link>
          </Card>
        </section>
      ) : null}

      {projects.length === 0 && !loading ? (
        <EmptyState
          icon={FolderPlus}
          title="No launch projects yet"
          description="Create your first real project and LaunchForge will start tracking it in Firestore."
          ctaLabel="Create your first project"
          ctaHref={routes.newProject}
        />
      ) : (
        <Card className="p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Recent projects</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">Active launch work</h2>
            </div>
            <Link href={routes.projects} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              View all projects
            </Link>
          </div>
          <div className="mt-5 grid gap-3">
            {projects.slice(0, 3).map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}/overview`}
                className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">{project.projectName}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{project.projectType} · {project.status}</p>
                  </div>
                  <p className="text-xs font-semibold text-[var(--muted)]">
                    Updated {formatFirestoreDate(project.updatedAt, "recently")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {projects.length > 0 ? (
        <Card className="p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
                Projects needing attention
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">
                Combined launch health priorities
              </h2>
            </div>
            <Link href={routes.launchHealth} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open Launch Health
            </Link>
          </div>
          <div className="mt-5 grid gap-3">
            {healthAttentionReports.map((summary) => (
              <Link
                key={summary.projectId}
                href={`/dashboard/projects/${summary.projectId}/health`}
                className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">{summary.projectName}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {summary.nextBestActions[0]?.title || "Keep launch systems polished"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <HealthLevelBadge level={summary.level} />
                    <HealthRiskBadge risk={summary.risk} />
                    <span className="rounded-full bg-[rgba(236,215,163,0.38)] px-3 py-1 text-sm font-semibold text-[var(--gold-deep)]">
                      {summary.score}%
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2" aria-label="Dashboard module previews">
        {dashboardPreviews.map((preview) => {
          const Icon = preview.icon;
          return (
            <Card key={preview.title} className="p-6 hover:-translate-y-1 hover:bg-white/72">
              <Icon className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="mt-5 font-display text-3xl font-semibold text-[var(--foreground)]">
                {preview.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{preview.description}</p>
            </Card>
          );
        })}
      </section>

      <Card className="p-6">
        <div className="flex items-center gap-3">
          <Activity className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Beta launch path</h2>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Start or resume onboarding", detail: "Use the guided flow if the dashboard feels too open-ended.", href: "/dashboard/onboarding" },
            { title: "Open help docs", detail: "Short module guides explain Radar, Audit, Captions, Studio, Dispatch, and Health.", href: "/help" },
            { title: "Review templates", detail: "Preview free and premium templates before sending them into a project.", href: routes.templates },
            { title: "Send beta feedback", detail: "Report confusing labels, broken actions, mobile issues, or unclear copy.", href: "#beta-feedback" }
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
            >
              <p className="font-semibold text-[var(--foreground)]">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
