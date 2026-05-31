import { calculateChecklistStats } from "@/lib/checklists/scoring";
import type { ChecklistItem } from "@/lib/checklists/types";
import { generateRecommendations } from "@/lib/reports/rules";
import {
  calculateCategoryScores,
  calculateRequiredCompletionScore,
  getConfidenceLabel,
  getLaunchDayReadiness,
  getPostLaunchReadiness,
  getReadinessNarrative,
  getRiskLevel,
  getStrongestCategories,
  getWeakestCategories
} from "@/lib/reports/scoring";
import type { LaunchReadinessReport, ProjectReportSummary } from "@/lib/reports/types";
import type { LaunchProject } from "@/types/project";

function buildSummary({
  projectName,
  overallScore,
  riskLevel,
  confidenceLabel,
  criticalMissingCount,
  topAction
}: {
  projectName: string;
  overallScore: number;
  riskLevel: string;
  confidenceLabel: string;
  criticalMissingCount: number;
  topAction?: string;
}) {
  return [
    `LaunchForge readiness report for ${projectName}: Overall score ${overallScore}/100`,
    `risk level ${riskLevel}`,
    `confidence ${confidenceLabel}`,
    `critical blockers ${criticalMissingCount}`,
    topAction ? `top recommended action: ${topAction}` : "no immediate recommended action"
  ].join(", ") + ".";
}

export function generateLaunchReadinessReport(
  project: LaunchProject,
  items: ChecklistItem[]
): LaunchReadinessReport {
  const stats = calculateChecklistStats(items);
  const requiredCompletionScore = calculateRequiredCompletionScore(stats);
  const categoryScores = calculateCategoryScores(items);
  const riskLevel = getRiskLevel({
    readinessScore: stats.readinessScore,
    criticalMissingCount: stats.criticalMissingCount,
    requiredCompletionScore
  });
  const confidenceLabel = getConfidenceLabel(stats.readinessScore);
  const readinessLevel = getReadinessNarrative(stats.readinessScore, riskLevel);
  const criticalBlockers = items
    .filter((item) => item.critical && !item.completed)
    .sort((a, b) => {
      if (a.points !== b.points) return b.points - a.points;
      return a.order - b.order;
    });
  const recommendations = generateRecommendations(project, items, stats, categoryScores);
  const polishOpportunities = recommendations.filter((recommendation) => recommendation.type === "Polish");
  const recommendedActions = recommendations.filter((recommendation) => recommendation.type !== "Polish");
  const nextBestActions = recommendedActions.slice(0, 5);

  return {
    projectId: project.id,
    projectName: project.projectName,
    projectType: project.projectType,
    projectStatus: project.status,
    generatedAt: new Date(),
    overallScore: stats.readinessScore,
    readinessLevel,
    riskLevel,
    confidenceLabel,
    summary: buildSummary({
      projectName: project.projectName,
      overallScore: stats.readinessScore,
      riskLevel,
      confidenceLabel,
      criticalMissingCount: stats.criticalMissingCount,
      topAction: recommendations[0]?.title
    }),
    requiredCompletionScore,
    criticalMissingCount: stats.criticalMissingCount,
    completedCount: stats.completedCount,
    totalCount: stats.totalCount,
    categoryScores,
    strongestCategories: getStrongestCategories(categoryScores),
    weakestCategories: getWeakestCategories(categoryScores),
    criticalBlockers,
    recommendedActions,
    nextBestActions,
    polishOpportunities,
    launchDayReadiness: getLaunchDayReadiness(categoryScores),
    postLaunchReadiness: getPostLaunchReadiness(categoryScores)
  };
}

function estimateActionCount(project: LaunchProject, riskLevel: string) {
  let count = 0;

  if (project.checklistCriticalMissingCount > 0) count += 1;
  if (!project.websiteUrl.trim()) count += 1;
  if (!project.tagline.trim()) count += 1;
  if (!project.launchDate && project.status === "Pre-launch") count += 1;
  if (riskLevel === "Critical Risk" || riskLevel === "High Risk") count += 2;
  if (riskLevel === "Medium Risk") count += 1;

  return Math.min(count, 8);
}

export function generateProjectReportSummary(project: LaunchProject): ProjectReportSummary {
  const requiredCompletionScore = project.checklistRequiredTotal > 0
    ? Math.round((project.checklistRequiredCompleted / project.checklistRequiredTotal) * 100)
    : 0;
  const riskLevel = getRiskLevel({
    readinessScore: project.launchReadinessScore,
    criticalMissingCount: project.checklistCriticalMissingCount,
    requiredCompletionScore
  });
  const confidenceLabel = getConfidenceLabel(project.launchReadinessScore);
  const pendingCount = Math.max(project.checklistTotalCount - project.checklistCompletedCount, 0);
  const checklistGenerated = project.checklistTotalCount > 0;
  const estimatedActionCount = checklistGenerated ? estimateActionCount(project, riskLevel) : 0;

  return {
    projectId: project.id,
    projectName: project.projectName,
    projectType: project.projectType,
    projectStatus: project.status,
    overallScore: project.launchReadinessScore,
    riskLevel,
    confidenceLabel,
    requiredCompletionScore,
    criticalMissingCount: project.checklistCriticalMissingCount,
    completedCount: project.checklistCompletedCount,
    totalCount: project.checklistTotalCount,
    pendingCount,
    checklistGenerated,
    estimatedActionCount,
    summary: checklistGenerated
      ? buildSummary({
          projectName: project.projectName,
          overallScore: project.launchReadinessScore,
          riskLevel,
          confidenceLabel,
          criticalMissingCount: project.checklistCriticalMissingCount,
          topAction: project.checklistCriticalMissingCount > 0
            ? "Clear critical blockers"
            : pendingCount > 0
              ? "Complete remaining checklist items"
              : "Prepare launch monitoring"
        })
      : "Generate Launch Radar first to unlock advanced report insights."
  };
}
