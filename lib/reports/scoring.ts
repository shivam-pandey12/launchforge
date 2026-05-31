import { checklistCategories, type ChecklistItem, type ChecklistStats } from "@/lib/checklists/types";
import { getReadinessLevel } from "@/lib/checklists/scoring";
import type {
  CategoryScore,
  CategoryStatus,
  ConfidenceLabel,
  ReadinessNarrative,
  ReportReadinessSection,
  RiskLevel
} from "@/lib/reports/types";

type RiskMetrics = {
  readinessScore: number;
  criticalMissingCount: number;
  requiredCompletionScore?: number;
  requiredCompleted?: number;
  requiredTotal?: number;
};

export const riskLevelRank: Record<RiskLevel, number> = {
  "Critical Risk": 0,
  "High Risk": 1,
  "Medium Risk": 2,
  "Low Risk": 3,
  "Launch Safe": 4
};

export function calculateRequiredCompletionScore(
  input: ChecklistItem[] | Pick<ChecklistStats, "requiredCompleted" | "requiredTotal">
) {
  const requiredTotal = Array.isArray(input)
    ? input.filter((item) => item.required).length
    : input.requiredTotal;
  const requiredCompleted = Array.isArray(input)
    ? input.filter((item) => item.required && item.completed).length
    : input.requiredCompleted;

  return requiredTotal > 0 ? Math.round((requiredCompleted / requiredTotal) * 100) : 0;
}

export function getCategoryStatus(score: number): CategoryStatus {
  if (score <= 35) return "Weak";
  if (score <= 65) return "Improving";
  if (score <= 85) return "Good";
  return "Strong";
}

export function calculateCategoryScores(items: ChecklistItem[]): CategoryScore[] {
  return checklistCategories
    .map((category) => {
      const categoryItems = items.filter((item) => item.category === category);
      const completedItems = categoryItems.filter((item) => item.completed);
      const pointsTotal = categoryItems.reduce((total, item) => total + item.points, 0);
      const pointsCompleted = completedItems.reduce((total, item) => total + item.points, 0);
      const score = pointsTotal > 0 ? Math.round((pointsCompleted / pointsTotal) * 100) : 0;

      return {
        category,
        score,
        status: getCategoryStatus(score),
        completed: completedItems.length,
        total: categoryItems.length,
        pointsCompleted,
        pointsTotal
      };
    })
    .filter((category) => category.total > 0);
}

export function getRiskLevel(metrics: RiskMetrics): RiskLevel {
  const requiredCompletionScore =
    typeof metrics.requiredCompletionScore === "number"
      ? metrics.requiredCompletionScore
      : calculateRequiredCompletionScore({
          requiredCompleted: metrics.requiredCompleted || 0,
          requiredTotal: metrics.requiredTotal || 0
        });

  if (metrics.criticalMissingCount >= 5 || metrics.readinessScore < 30) {
    return "Critical Risk";
  }

  if (
    metrics.criticalMissingCount >= 3 ||
    metrics.readinessScore < 55 ||
    requiredCompletionScore < 50
  ) {
    return "High Risk";
  }

  if (
    metrics.criticalMissingCount >= 1 ||
    metrics.readinessScore < 75 ||
    requiredCompletionScore < 75
  ) {
    return "Medium Risk";
  }

  if (
    metrics.readinessScore >= 90 &&
    metrics.criticalMissingCount === 0 &&
    requiredCompletionScore >= 90
  ) {
    return "Launch Safe";
  }

  return "Low Risk";
}

export function getConfidenceLabel(score: number): ConfidenceLabel {
  if (score <= 30) return "Weak launch confidence";
  if (score <= 55) return "Improving launch confidence";
  if (score <= 75) return "Good launch confidence";
  if (score <= 90) return "Strong launch confidence";
  return "Premium launch confidence";
}

export function getReadinessNarrative(score: number, riskLevel: RiskLevel): ReadinessNarrative {
  const label = getReadinessLevel(score);

  const narratives: Record<ReadinessNarrative["label"], Omit<ReadinessNarrative, "label">> = {
    "Not Ready": {
      explanation:
        "Your project still has important launch gaps. Focus on critical blockers and required checklist items before announcing publicly.",
      recommendedMindset: "Stabilize the foundation before promotion.",
      nextActionText: "Clear critical and required launch basics first."
    },
    "Needs Work": {
      explanation:
        "The launch foundation exists, but key trust, mobile, legal, or content gaps may reduce confidence.",
      recommendedMindset: "Protect the first impression before widening reach.",
      nextActionText: "Work through high-impact recommendations and required items."
    },
    "Almost Ready": {
      explanation:
        "Your project is close. Complete the highest-impact missing items before the launch push.",
      recommendedMindset: "Move from readiness to controlled launch preparation.",
      nextActionText: "Finish weak categories and remove remaining blockers."
    },
    "Launch Ready": {
      explanation:
        "Your project is ready for a controlled public launch. Finish polish tasks and prepare launch assets.",
      recommendedMindset: "Launch deliberately, monitor closely, and keep polishing.",
      nextActionText: "Prepare promotion, reporting, and post-launch follow-up."
    },
    "Polished Launch": {
      explanation:
        "Your project has strong launch readiness. Move into promotion, monitoring, and post-launch updates.",
      recommendedMindset: "Keep momentum through launch day and early feedback.",
      nextActionText: "Publish, monitor, collect feedback, and document learnings."
    }
  };

  const narrative = narratives[label];

  return {
    label,
    explanation:
      riskLevel === "Critical Risk"
        ? `${narrative.explanation} The current risk level is critical, so treat blockers as launch-stopping work.`
        : narrative.explanation,
    recommendedMindset: narrative.recommendedMindset,
    nextActionText: narrative.nextActionText
  };
}

export function getStrongestCategories(categoryScores: CategoryScore[], limit = 3) {
  return [...categoryScores]
    .filter((category) => category.pointsTotal > 0)
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      return b.pointsCompleted - a.pointsCompleted;
    })
    .slice(0, limit);
}

export function getWeakestCategories(categoryScores: CategoryScore[], limit = 3) {
  return [...categoryScores]
    .filter((category) => category.pointsTotal > 0)
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return b.pointsTotal - a.pointsTotal;
    })
    .slice(0, limit);
}

export function getCategoryScore(categoryScores: CategoryScore[], category: CategoryScore["category"]) {
  return categoryScores.find((score) => score.category === category);
}

export function getLaunchDayReadiness(categoryScores: CategoryScore[]): ReportReadinessSection {
  const category = getCategoryScore(categoryScores, "Launch Day");
  const score = category?.score || 0;

  return {
    title: "Launch day readiness",
    category: "Launch Day",
    score,
    status: getCategoryStatus(score),
    explanation:
      score >= 75
        ? "Launch day checks are in a controlled state. Keep final link and account tests close before publishing."
        : "Launch day still needs attention. Final links, auth, 404 handling, backups, and announcement steps should be reviewed manually."
  };
}

export function getPostLaunchReadiness(categoryScores: CategoryScore[]): ReportReadinessSection {
  const category = getCategoryScore(categoryScores, "Post Launch");
  const score = category?.score || 0;

  return {
    title: "Post-launch readiness",
    category: "Post Launch",
    score,
    status: getCategoryStatus(score),
    explanation:
      score >= 75
        ? "Post-launch follow-up is planned enough to support monitoring, feedback, fixes, and update notes."
        : "Post-launch readiness is still light. Prepare monitoring, feedback collection, early fixes, and a first update path."
  };
}
