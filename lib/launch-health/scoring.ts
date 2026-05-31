import type { LaunchProject } from "@/types/project";
import type {
  LaunchHealthBreakdownEntry,
  LaunchHealthInputs,
  LaunchHealthLevel,
  LaunchHealthModuleKey,
  LaunchHealthModuleStatus,
  LaunchHealthRisk
} from "./types";

export const launchHealthWeights: Record<LaunchHealthModuleKey, number> = {
  radar: 0.3,
  audit: 0.2,
  brand: 0.15,
  captions: 0.1,
  studio: 0.1,
  dispatch: 0.1,
  profile: 0.05
};

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function calculateProjectProfileScore(project: LaunchProject) {
  const fields = [
    project.projectName,
    project.projectType,
    project.tagline,
    project.description,
    project.websiteUrl,
    project.launchDate,
    project.audience,
    project.status
  ];
  const completed = fields.filter((field) => String(field || "").trim().length > 0).length;
  return Math.round((completed / fields.length) * 100);
}

export function calculateCaptionReadinessScore(savedCount: number) {
  if (savedCount <= 0) return 0;
  if (savedCount === 1) return 40;
  if (savedCount <= 3) return 70;
  return 100;
}

export function calculateLaunchStudioScore(savedCount: number, exportedCount: number) {
  if (exportedCount > 0) return 100;
  if (savedCount <= 0) return 0;
  if (savedCount === 1) return 50;
  return 80;
}

export function calculateDispatchReadinessScore({
  settingsSaved,
  isPublic,
  publishedCount
}: {
  settingsSaved: boolean;
  isPublic: boolean;
  publishedCount: number;
}) {
  if (!settingsSaved) return 0;
  if (!isPublic) return 35;
  if (publishedCount <= 0) return 60;
  if (publishedCount === 1) return 85;
  return 100;
}

export function getLaunchHealthLevel(score: number): LaunchHealthLevel {
  if (score <= 30) return "Fragile Launch";
  if (score <= 55) return "Foundation Needed";
  if (score <= 75) return "Launch Building";
  if (score <= 90) return "Launch Ready";
  return "Launch System Strong";
}

export function getLaunchHealthModuleStatus(score: number): LaunchHealthModuleStatus {
  if (score <= 0) return "Not Started";
  if (score <= 40) return "Needs Work";
  if (score <= 75) return "In Progress";
  if (score <= 90) return "Ready";
  return "Strong";
}

export function getLaunchHealthRisk({
  score,
  manualCriticalBlockers,
  auditCriticalIssues,
  dispatchScore
}: {
  score: number;
  manualCriticalBlockers: number;
  auditCriticalIssues: number;
  dispatchScore: number;
}): LaunchHealthRisk {
  if (score < 30 || manualCriticalBlockers >= 5 || auditCriticalIssues >= 5) {
    return "Critical Risk";
  }
  if (score < 55 || manualCriticalBlockers >= 3 || auditCriticalIssues >= 3) {
    return "High Risk";
  }
  if (score < 75 || manualCriticalBlockers >= 1 || auditCriticalIssues >= 1) {
    return "Medium Risk";
  }
  if (score >= 90 && manualCriticalBlockers === 0 && auditCriticalIssues === 0 && dispatchScore >= 85) {
    return "Strong Position";
  }
  return "Low Risk";
}

export function calculateLaunchHealthScore(breakdown: LaunchHealthBreakdownEntry[]) {
  return clampScore(
    breakdown.reduce((total, entry) => total + entry.score * entry.weight, 0)
  );
}

function entry(
  key: LaunchHealthModuleKey,
  score: number,
  project: LaunchProject,
  detail: string,
  description: string,
  ctaLabel: string,
  route: string
): LaunchHealthBreakdownEntry {
  const normalized = clampScore(score);
  const weight = launchHealthWeights[key];

  return {
    key,
    label: {
      radar: "Launch Radar",
      audit: "Website Audit",
      brand: "Brand Vault",
      captions: "Caption Studio",
      studio: "Launch Studio",
      dispatch: "Dispatch",
      profile: "Project Profile"
    }[key],
    score: normalized,
    weight,
    weightedScore: Math.round(normalized * weight * 10) / 10,
    status: getLaunchHealthModuleStatus(normalized),
    description,
    ctaLabel,
    ctaHref: `/dashboard/projects/${project.id}/${route}`,
    detail
  };
}

export function createLaunchHealthBreakdown(inputs: LaunchHealthInputs): LaunchHealthBreakdownEntry[] {
  const { project } = inputs;
  const savedCaptions = inputs.savedCaptionCount || 0;
  const savedDesigns = inputs.savedDesignCount || 0;
  const exportedDesigns = inputs.exportedDesignCount || 0;
  const dispatchScore = calculateDispatchReadinessScore({
    settingsSaved: Boolean(inputs.dispatchSettingsSaved),
    isPublic: Boolean(inputs.dispatchPublic),
    publishedCount: inputs.publishedDispatchCount || 0
  });

  return [
    entry(
      "radar",
      project.launchReadinessScore,
      project,
      project.checklistTotalCount > 0
        ? `${project.checklistCompletedCount}/${project.checklistTotalCount} checklist items complete`
        : "Launch Radar not generated yet",
      "Manual checklist readiness from Launch Radar.",
      "Open Launch Radar",
      "launch-radar"
    ),
    entry(
      "audit",
      project.latestAuditId ? project.latestAuditScore : 0,
      project,
      project.latestAuditId
        ? `${project.latestAuditCriticalIssues} critical website issues`
        : "Website audit not run yet",
      "Automated public website launch signals.",
      project.latestAuditId ? "Open Audit" : "Run Audit",
      "audit"
    ),
    entry(
      "brand",
      inputs.brandScore || 0,
      project,
      inputs.brandScore ? `${inputs.brandScore}/100 brand completion` : "Brand Vault not configured",
      "Reusable logo, colors, tone, CTAs, links, and assets.",
      "Open Brand Vault",
      "brand-vault"
    ),
    entry(
      "captions",
      calculateCaptionReadinessScore(savedCaptions),
      project,
      `${savedCaptions} saved captions`,
      "Template-based launch and update copy prepared for sharing.",
      "Open Caption Studio",
      "captions"
    ),
    entry(
      "studio",
      calculateLaunchStudioScore(savedDesigns, exportedDesigns),
      project,
      `${savedDesigns} saved designs · ${exportedDesigns} PNG exports`,
      "Launch visuals, social cards, thumbnails, and update graphics.",
      "Open Launch Studio",
      "launch-studio"
    ),
    entry(
      "dispatch",
      dispatchScore,
      project,
      inputs.dispatchPublic
        ? `${inputs.publishedDispatchCount || 0} published Dispatch posts`
        : inputs.dispatchSettingsSaved
          ? "Public page configured but private"
          : "Dispatch not configured",
      "Public launch page and update timeline readiness.",
      "Open Dispatch",
      "dispatch"
    ),
    entry(
      "profile",
      calculateProjectProfileScore(project),
      project,
      "Project basics and launch context",
      "Core project fields used across LaunchForge.",
      "Edit Project",
      "settings"
    )
  ];
}
