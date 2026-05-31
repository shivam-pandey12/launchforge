import {
  calculateLaunchHealthScore,
  createLaunchHealthBreakdown,
  getLaunchHealthLevel,
  getLaunchHealthRisk
} from "./scoring";
import {
  generateLaunchHealthBlockers,
  generateLaunchHealthRecommendations
} from "./recommendations";
import { generateLaunchHealthSummary } from "./summary";
import type { LaunchHealthInputs, LaunchHealthReport } from "./types";

export function generateLaunchHealthReport(inputs: LaunchHealthInputs): LaunchHealthReport {
  const breakdown = createLaunchHealthBreakdown(inputs);
  const score = calculateLaunchHealthScore(breakdown);
  const level = getLaunchHealthLevel(score);
  const dispatchScore = breakdown.find((entry) => entry.key === "dispatch")?.score || 0;
  const risk = getLaunchHealthRisk({
    score,
    manualCriticalBlockers: inputs.project.checklistCriticalMissingCount,
    auditCriticalIssues: inputs.project.latestAuditCriticalIssues,
    dispatchScore
  });
  const blockers = generateLaunchHealthBlockers(inputs.project);
  const recommendations = generateLaunchHealthRecommendations(inputs.project, breakdown);
  const sortedByScore = [...breakdown].sort((a, b) => a.score - b.score);

  return {
    projectId: inputs.project.id,
    projectName: inputs.project.projectName,
    generatedAt: new Date(),
    score,
    level,
    risk,
    summary: generateLaunchHealthSummary(level),
    breakdown,
    strongestAreas: [...breakdown].sort((a, b) => b.score - a.score).slice(0, 3),
    weakestAreas: sortedByScore.slice(0, 3),
    blockers,
    recommendations,
    nextBestActions: recommendations.slice(0, 5)
  };
}

export const launchHealthRiskRank = {
  "Critical Risk": 1,
  "High Risk": 2,
  "Medium Risk": 3,
  "Low Risk": 4,
  "Strong Position": 5
} as const;
