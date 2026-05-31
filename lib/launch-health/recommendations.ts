import type {
  LaunchHealthBlocker,
  LaunchHealthBreakdownEntry,
  LaunchHealthRecommendation
} from "./types";
import type { LaunchProject } from "@/types/project";

const priorityByModule: Record<LaunchHealthBreakdownEntry["key"], number> = {
  radar: 1,
  audit: 2,
  brand: 3,
  captions: 5,
  studio: 5,
  dispatch: 4,
  profile: 6
};

function recommendationForArea(area: LaunchHealthBreakdownEntry): LaunchHealthRecommendation {
  const copy = {
    radar: {
      title: "Complete more launch checklist items.",
      description: "Manual checklist progress carries the largest Launch Health weight.",
      actionLabel: "Open Launch Radar"
    },
    audit: {
      title: area.score === 0 ? "Run your first website audit." : "Fix technical and SEO audit issues.",
      description: "The website audit catches public launch signals like metadata, HTTPS, mobile setup, and links.",
      actionLabel: area.score === 0 ? "Run Audit" : "Open Audit"
    },
    brand: {
      title: "Complete your Brand Vault.",
      description: "Brand setup powers reusable tone, colors, CTAs, assets, captions, posters, and Dispatch pages.",
      actionLabel: "Open Brand Vault"
    },
    captions: {
      title: "Prepare reusable launch captions.",
      description: "Saved captions make launch announcements and updates easier to share.",
      actionLabel: "Open Caption Studio"
    },
    studio: {
      title: "Create visual launch assets.",
      description: "Saved and exported Launch Studio designs prepare your project for social and update graphics.",
      actionLabel: "Open Launch Studio"
    },
    dispatch: {
      title: "Publish or configure your Dispatch page.",
      description: "Dispatch turns private project updates into a clean public launch timeline.",
      actionLabel: "Open Dispatch"
    },
    profile: {
      title: "Complete project profile details.",
      description: "Project context improves reports, captions, assets, audits, and public update pages.",
      actionLabel: "Edit Project"
    }
  }[area.key];

  return {
    id: `health-${area.key}`,
    moduleKey: area.key,
    priority: priorityByModule[area.key],
    href: area.ctaHref,
    ...copy
  };
}

export function generateLaunchHealthBlockers(project: LaunchProject): LaunchHealthBlocker[] {
  const blockers: LaunchHealthBlocker[] = [];

  if (project.checklistCriticalMissingCount > 0) {
    blockers.push({
      id: "manual-critical-blockers",
      title: "Critical Launch Radar blockers",
      description: `${project.checklistCriticalMissingCount} manual critical checklist items are still incomplete.`,
      severity: project.checklistCriticalMissingCount >= 3 ? "Critical" : "High",
      href: `/dashboard/projects/${project.id}/launch-radar`
    });
  }

  if (project.latestAuditCriticalIssues > 0) {
    blockers.push({
      id: "audit-critical-issues",
      title: "Critical website audit issues",
      description: `${project.latestAuditCriticalIssues} high-impact public website issues were found.`,
      severity: project.latestAuditCriticalIssues >= 3 ? "Critical" : "High",
      href: `/dashboard/projects/${project.id}/audit`
    });
  }

  if (!project.websiteUrl) {
    blockers.push({
      id: "missing-project-url",
      title: "Project URL missing",
      description: "Add a live or staging URL so Auto Website Audit and launch links can work.",
      severity: "Medium",
      href: `/dashboard/projects/${project.id}/settings`
    });
  }

  return blockers;
}

export function generateLaunchHealthRecommendations(
  project: LaunchProject,
  breakdown: LaunchHealthBreakdownEntry[]
) {
  const weakAreas = breakdown
    .filter((area) => area.score < 70)
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      if (a.weight !== b.weight) return b.weight - a.weight;
      return priorityByModule[a.key] - priorityByModule[b.key];
    });

  const recommendations = weakAreas.map(recommendationForArea);

  if (project.checklistCriticalMissingCount > 0) {
    recommendations.unshift({
      id: "health-clear-critical-radar",
      title: "Clear critical launch blockers.",
      description: "Critical Launch Radar items should be handled before public promotion.",
      moduleKey: "radar",
      priority: 0,
      actionLabel: "Review Blockers",
      href: `/dashboard/projects/${project.id}/launch-radar`
    });
  }

  return recommendations
    .filter((recommendation, index, all) => all.findIndex((item) => item.id === recommendation.id) === index)
    .slice(0, 8);
}
