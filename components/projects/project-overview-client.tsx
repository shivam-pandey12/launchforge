"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BarChart3, CircleAlert, ClipboardCheck, FileBarChart2, FileText, Globe2, HeartPulse, ImageIcon, Link2, Megaphone, MessageSquare, Palette, Radar, RadioTower, Sparkles } from "lucide-react";
import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { BrandStatusBadge } from "@/components/brand-vault/brand-status-badge";
import { HealthLevelBadge, HealthRiskBadge } from "@/components/launch-health/health-badges";
import { PublicStatsCard } from "@/components/public-launch/public-stats-card";
import { SeoStatusCard } from "@/components/public-launch/seo-status-card";
import { ConfidenceBadge, RiskBadge } from "@/components/reports/risk-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useBrandVault } from "@/hooks/use-brand-vault";
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProjectChecklist } from "@/hooks/use-project-checklist";
import { useProjectDispatch } from "@/hooks/use-project-dispatch";
import { useProjectCollaboration } from "@/hooks/use-project-collaboration";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useProjectLaunchDesigns } from "@/hooks/use-launch-designs";
import { useProject } from "@/hooks/use-projects";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { formatFirestoreDate, formatInputDate } from "@/lib/date";
import { generateLaunchHealthReport } from "@/lib/launch-health/generate-report";
import { generateLaunchReadinessReport } from "@/lib/reports/generate-report";

const nextActionTemplates = [
  { title: "Inspect combined Launch Health", description: "See weakest modules and next best action.", icon: HeartPulse, href: (projectId: string) => `/dashboard/projects/${projectId}/health` },
  { title: "Complete Launch Radar checklist", description: "Manual readiness tasks and critical blockers.", icon: ClipboardCheck, href: (projectId: string) => `/dashboard/projects/${projectId}/launch-radar` },
  { title: "Set up Brand Vault", description: "Logo, colors, tone, CTA, hashtags, and assets.", icon: Sparkles, href: (projectId: string) => `/dashboard/projects/${projectId}/brand-vault` },
  { title: "Create launch captions", description: "Template-based copy for launch and update posts.", icon: FileText, href: (projectId: string) => `/dashboard/projects/${projectId}/captions` },
  { title: "Create Launch Studio graphics", description: "Template-based cards and PNG exports.", icon: Palette, href: (projectId: string) => `/dashboard/projects/${projectId}/launch-studio` },
  { title: "Publish Dispatch updates", description: "Draft, publish, repair, and share public updates.", icon: RadioTower, href: (projectId: string) => `/dashboard/projects/${projectId}/dispatch` },
  { title: "Run Auto Website Audit", description: "Basic automated website checks, separate from Radar.", icon: Globe2, href: (projectId: string) => `/dashboard/projects/${projectId}/audit` }
];

export function ProjectOverviewClient({ projectId }: { projectId: string }) {
  const { project, loading, error } = useProject(projectId);
  const { profile: brandProfile } = useBrandVault(project);
  const { captions } = useProjectCaptions(project);
  const { designs } = useProjectLaunchDesigns(project);
  const { posts: dispatchPosts, publishedPosts, draftPosts, latestPost: latestDispatchPost } = useProjectDispatch(project);
  const { summary: collaborationSummary, activity: collaborationActivity } = useProjectCollaboration(project);
  const { settings: publicSettings } = usePublicSettings(project);
  const dispatchSummaryProjects = useMemo(() => (project ? [project] : []), [project]);
  const { summaries: dispatchSummaries } = useDispatchSummaries(dispatchSummaryProjects);
  const { items, recommendedFixes } = useProjectChecklist(project);
  const report = useMemo(() => {
    if (!project || items.length === 0) {
      return null;
    }

    return generateLaunchReadinessReport(project, items);
  }, [items, project]);

  if (loading) {
    return <LoadingState title="Loading project" description="Opening the selected launch project." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Megaphone}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  const activeCaptions = captions.filter((caption) => caption.status !== "Archived");
  const copiedCaptionCount = captions.reduce((total, caption) => total + caption.copiedCount, 0);
  const latestCaption = captions[0];
  const activeDesigns = designs.filter((design) => design.status !== "Archived");
  const exportedDesignCount = designs.reduce((total, design) => total + design.exportedCount, 0);
  const latestDesign = designs[0];
  const activeDispatchPosts = dispatchPosts.filter((post) => post.status !== "Archived");
  const publicPage = dispatchSummaries[project.id]?.publicPage || null;
  const healthReport = generateLaunchHealthReport({
    project,
    brandScore: brandProfile?.completionScore || 0,
    savedCaptionCount: activeCaptions.length,
    savedDesignCount: activeDesigns.length,
    exportedDesignCount,
    dispatchSettingsSaved: Boolean(publicSettings),
    dispatchPublic: Boolean(publicSettings?.isPublic),
    publishedDispatchCount: publishedPosts.length
  });
  const workflowCards = [
    {
      title: "Launch Radar",
      status: project.checklistTotalCount > 0 ? `${project.launchReadinessScore}% readiness` : "Not generated",
      purpose: "Manual checklist for launch tasks, blockers, and category progress.",
      nextAction: project.checklistTotalCount > 0 ? "Review blockers" : "Generate checklist",
      href: `/dashboard/projects/${project.id}/launch-radar`,
      icon: Radar
    },
    {
      title: "Auto Audit",
      status: project.latestAuditId ? `${project.latestAuditScore}% website score` : "Not run",
      purpose: "Basic automated website audit for public HTML signals only.",
      nextAction: project.latestAuditId ? "Review evidence" : "Run audit",
      href: `/dashboard/projects/${project.id}/audit`,
      icon: Globe2
    },
    {
      title: "Brand Vault",
      status: brandProfile ? `${brandProfile.completionScore}% ${brandProfile.completionLevel}` : "Needs setup",
      purpose: "Reusable logo, colors, tone, CTA, hashtags, and launch assets.",
      nextAction: brandProfile ? "Improve brand profile" : "Add brand basics",
      href: `/dashboard/projects/${project.id}/brand-vault`,
      icon: Palette
    },
    {
      title: "Captions",
      status: `${activeCaptions.length} saved`,
      purpose: "Template-based launch and update captions using project and brand data.",
      nextAction: activeCaptions.length ? "Edit or copy captions" : "Create first caption",
      href: `/dashboard/projects/${project.id}/captions`,
      icon: FileText
    },
    {
      title: "Launch Studio",
      status: `${activeDesigns.length} saved · ${exportedDesignCount} exports`,
      purpose: "Template-based visuals for posts, thumbnails, cards, and hero graphics.",
      nextAction: activeDesigns.length ? "Open saved designs" : "Create first design",
      href: `/dashboard/projects/${project.id}/launch-studio`,
      icon: ImageIcon
    },
    {
      title: "Dispatch",
      status: publicSettings?.isPublic ? `${publishedPosts.length} public updates` : "Private",
      purpose: "Public update page, draft posts, publish state, and mirror repair.",
      nextAction: publicSettings?.isPublic ? "Manage public page" : "Set up public page",
      href: `/dashboard/projects/${project.id}/dispatch`,
      icon: RadioTower
    },
    {
      title: "Analytics",
      status: publicPage?.isPublic ? `${publicPage.viewCount + publicPage.updatesViewCount} views` : "No public data",
      purpose: "Lightweight public engagement for views, CTA clicks, shares, and copies.",
      nextAction: publicPage?.isPublic ? "Review engagement" : "Enable Dispatch first",
      href: `/dashboard/projects/${project.id}/analytics`,
      icon: BarChart3
    },
    {
      title: "Launch Health",
      status: `${healthReport.score}/100`,
      purpose: "Combined private score across Radar, audit, brand, copy, visuals, Dispatch, and profile completeness.",
      nextAction: "Open weakest modules",
      href: `/dashboard/projects/${project.id}/health`,
      icon: HeartPulse
    },
    {
      title: "Reports",
      status: report ? `${report.overallScore}/100 report` : "Needs Radar",
      purpose: "Rule-based readiness report from manual Launch Radar checklist data.",
      nextAction: report ? "Review recommendations" : "Generate Radar first",
      href: `/dashboard/projects/${project.id}/report`,
      icon: FileBarChart2
    }
  ];

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · ${project.status}`}
        title={project.projectName}
        description={project.tagline || "No tagline added yet."}
        ctaLabel="Edit project"
        ctaHref={`/dashboard/projects/${project.id}/settings`}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Health" value={`${healthReport.score}%`} icon={HeartPulse} hint="Combined private launch score." />
        <StatCard label="Readiness" value={`${project.launchReadinessScore}%`} icon={ClipboardCheck} hint="Calculated from Launch Radar points." />
        <StatCard label="Checklist" value={`${project.checklistCompletedCount}/${project.checklistTotalCount}`} icon={ClipboardCheck} hint="Manual checklist progress." />
        <StatCard label="Critical" value={String(project.checklistCriticalMissingCount)} icon={CircleAlert} hint="Critical missing items." />
        <StatCard label="Audit score" value={project.latestAuditId ? `${project.latestAuditScore}%` : "--"} icon={Globe2} hint="Separate public website audit." />
      </section>

      <Card className="border-[rgba(185,155,85,0.3)] bg-[rgba(255,248,236,0.94)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Launch Health</Badge>
              <HealthLevelBadge level={healthReport.level} />
              <HealthRiskBadge risk={healthReport.risk} />
            </div>
            <h2 className="mt-4 font-display text-5xl font-semibold text-[var(--foreground)]">
              {healthReport.score}/100 combined score
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {healthReport.summary}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">
              Next: {healthReport.nextBestActions[0]?.title || "Keep launch systems polished"}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/health`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            Open Launch Health
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Team / Client Mode</Badge>
              <Badge variant={collaborationSummary.activeReviews > 0 ? "soft" : "outline"}>
                {collaborationSummary.activeReviews} active review links
              </Badge>
              <Badge variant={collaborationSummary.pendingApprovals > 0 ? "soft" : "outline"}>
                {collaborationSummary.pendingApprovals} pending approvals
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {collaborationSummary.openComments} open collaboration comments
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {collaborationActivity[0]
                ? `Latest: ${collaborationActivity[0].description}`
                : "Create controlled client review links, collect comments, and track approval decisions for launch assets."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/dashboard/projects/${project.id}/reviews`}
              className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              Open Reviews
            </Link>
            <Link
              href={`/dashboard/projects/${project.id}/activity`}
              className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/65 px-5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Activity
            </Link>
          </div>
        </div>
      </Card>

      <Card className="border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.92)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Launch Radar</p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">Readiness: {project.launchReadinessScore}%</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {project.checklistTotalCount > 0
                ? `${project.checklistCompletedCount}/${project.checklistTotalCount} items complete · ${project.checklistRequiredCompleted}/${project.checklistRequiredTotal} required · ${project.checklistCriticalMissingCount} critical missing`
                : "Generate Launch Radar to start tracking checklist readiness."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/launch-radar`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[rgba(236,215,163,0.22)] bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[var(--midnight)] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86]"
          >
            <Radar className="h-4 w-4" aria-hidden="true" />
            Open Launch Radar
          </Link>
        </div>
        {publicSettings?.isPublic ? (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <SeoStatusCard page={publicPage || publicSettings} publishedPostCount={publishedPosts.length} title="SEO & share readiness" />
            <PublicStatsCard
              views={publicPage?.viewCount || 0}
              updatesViews={publicPage?.updatesViewCount || 0}
              shares={publicPage?.shareCount || 0}
              ctaClicks={publicPage?.ctaClickCount || 0}
            />
          </div>
        ) : null}
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Auto Website Audit</Badge>
              <AuditStatusBadge status={project.latestAuditStatus} />
              <AuditLevelBadge level={project.latestAuditLevel} />
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {project.latestAuditId ? `${project.latestAuditScore}/100 website score` : "No website audit yet"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {project.latestAuditId
                ? `${project.latestAuditCriticalIssues} critical website issues · last audited ${formatFirestoreDate(project.latestAuditAt, "recently")}`
                : "Run a bounded public website scan for metadata, mobile, legal pages, social previews, and limited link checks."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/audit`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            Open Website Audit
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Analytics</Badge>
              <Badge variant={publicPage?.isPublic ? "soft" : "outline"}>
                {publicPage?.isPublic ? "Public tracking active" : "Needs public page"}
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {publicPage?.isPublic ? `${publicPage.viewCount + publicPage.updatesViewCount} public page views` : "No public analytics yet"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {publicPage?.isPublic
                ? `${publicPage.ctaClickCount} CTA clicks · ${publicPage.shareCount} share or copy actions from Dispatch public pages.`
                : "Enable a Dispatch public page to collect privacy-safe engagement rollups."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/analytics`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Open Analytics
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="soft">Launch Readiness Report</Badge>
              {report ? <RiskBadge risk={report.riskLevel} /> : null}
              {report ? <ConfidenceBadge confidence={report.confidenceLabel} /> : null}
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {report ? `${report.overallScore}/100 · ${report.readinessLevel.label}` : "Report unlocks after Launch Radar"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {report
                ? report.readinessLevel.explanation
                : "Generate the project checklist first to calculate risk, confidence, and rule-based recommendations."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/report`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
            View Full Report
          </Link>
        </div>
        {report?.nextBestActions.length ? (
          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            {report.nextBestActions.slice(0, 3).map((recommendation) => (
              <Link
                key={recommendation.id}
                href={`/dashboard/projects/${project.id}/report`}
                className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
              >
                <Badge variant={recommendation.severity === "Critical" ? "gold" : "soft"}>
                  {recommendation.severity}
                </Badge>
                <p className="mt-3 font-semibold text-[var(--foreground)]">{recommendation.title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{recommendation.reason}</p>
              </Link>
            ))}
          </div>
        ) : null}
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Dispatch</Badge>
              <Badge variant={publicSettings?.isPublic ? "soft" : "outline"}>
                {publicSettings?.isPublic ? "Public page live" : "Private"}
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {publishedPosts.length} published updates
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {latestDispatchPost
                ? `Latest: ${latestDispatchPost.title} · ${draftPosts.length} drafts · ${activeDispatchPosts.length} active posts`
                : "Create launch announcements, update timelines, and public project pages from Dispatch."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/dispatch`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <RadioTower className="h-4 w-4" aria-hidden="true" />
            Open Dispatch
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Launch Studio</Badge>
              <Badge variant={brandProfile ? "soft" : "outline"}>
                {brandProfile ? "Brand powered" : "Project defaults"}
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {activeDesigns.length} saved designs
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {latestDesign
                ? `Latest: ${latestDesign.title} · ${exportedDesignCount} total PNG exports`
                : "Create template-based launch posters, thumbnails, update cards, and social graphics from saved project data."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/launch-studio`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            Open Launch Studio
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <BrandStatusBadge profile={brandProfile} />
              <Badge variant="soft">{brandProfile?.completionLevel || "Empty"}</Badge>
              {brandProfile ? <Badge variant="outline">{brandProfile.brandTone}</Badge> : null}
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              Brand Vault {brandProfile ? `${brandProfile.completionScore}/100` : "needs setup"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {brandProfile
                ? `${brandProfile.visualStyle} visual system with ${brandProfile.typographyStyle} typography.`
                : "Save the logo, colors, tone, CTAs, social links, and reusable launch assets for this project."}
            </p>
            <div className="mt-5 grid max-w-md grid-cols-5 gap-2">
              {(brandProfile
                ? [brandProfile.primaryColor, brandProfile.secondaryColor, brandProfile.accentColor, brandProfile.backgroundColor, brandProfile.textColor]
                : ["#11100D", "#F7F1E6", "#D6B76A", "#FFF8EC", "#111111"]
              ).map((color, index) => (
                <span
                  key={`${color}-${index}`}
                  className="h-9 rounded-2xl border border-[var(--border)]"
                  style={{ background: color }}
                  title={color}
                />
              ))}
            </div>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/brand-vault`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            Open Brand Vault
          </Link>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Caption Studio</Badge>
              <Badge variant={brandProfile ? "soft" : "outline"}>
                {brandProfile ? "Brand powered" : "Project defaults"}
              </Badge>
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">
              {activeCaptions.length} saved captions
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {latestCaption
                ? `Latest: ${latestCaption.title} · ${copiedCaptionCount} total copies`
                : "Generate deterministic launch and update captions from templates, project data, and Brand Vault values."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/captions`}
            className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-5 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Open Captions
          </Link>
        </div>
      </Card>

      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <Card className="p-6">
          <Badge>Project details</Badge>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["Project type", project.projectType],
              ["Status", project.status],
              ["Launch date", formatInputDate(project.launchDate)],
              ["Audience", project.audience || "Not set"],
              ["Website", project.websiteUrl || "Not set"],
              ["Public slug", project.publicSlug || "Not generated"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">{label}</dt>
                <dd className="mt-2 break-words text-sm font-semibold text-[var(--foreground)]">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/45 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Description</p>
            <p className="mt-2 text-sm leading-6 text-[var(--foreground)]">
              {project.description || "No description added yet."}
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <Badge variant="soft">Next actions</Badge>
          <div className="mt-5 grid gap-3">
            {nextActionTemplates.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href(project.id)} className="premium-focus flex gap-3 rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-[var(--foreground)]">{action.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{action.description}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <div className="flex items-center gap-3">
          <CircleAlert className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
            Top fixes before launch
          </h2>
        </div>
        {recommendedFixes.length === 0 ? (
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Generate Launch Radar or complete more items to see recommended fixes here.
          </p>
        ) : (
          <div className="mt-5 grid gap-3">
            {recommendedFixes.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                href={`/dashboard/projects/${project.id}/launch-radar`}
                className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:bg-white/75"
              >
                <div className="flex flex-wrap gap-2">
                  {item.critical ? <Badge variant="gold">Critical</Badge> : null}
                  {item.required ? <Badge variant="outline">Required</Badge> : null}
                  <Badge variant="soft">{item.category}</Badge>
                </div>
                <p className="mt-3 font-semibold text-[var(--foreground)]">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Beta launch workflow</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Follow the path from manual readiness to public launch page, then use analytics and Launch Health to decide what to improve next.
            </p>
          </div>
          <Link href={`/dashboard/projects/${project.id}/health`} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
            Open Launch Health
          </Link>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {workflowCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="premium-focus rounded-2xl border border-[var(--border)] bg-white/45 p-4 transition hover:-translate-y-0.5 hover:bg-white/76"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <Badge variant="soft">{card.status}</Badge>
                </div>
                <h3 className="mt-4 font-semibold text-[var(--foreground)]">{card.title}</h3>
                <p className="mt-2 min-h-[3rem] text-sm leading-6 text-[var(--muted)]">{card.purpose}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">{card.nextAction}</p>
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
