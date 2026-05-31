import type { ChecklistCategory, ChecklistItem } from "@/lib/checklists/types";
import type { ProjectStatus, ProjectType } from "@/types/project";

export const riskLevels = [
  "Critical Risk",
  "High Risk",
  "Medium Risk",
  "Low Risk",
  "Launch Safe"
] as const;

export const confidenceLabels = [
  "Weak launch confidence",
  "Improving launch confidence",
  "Good launch confidence",
  "Strong launch confidence",
  "Premium launch confidence"
] as const;

export const recommendationSeverities = ["Critical", "High", "Medium", "Low"] as const;
export const recommendationTypes = ["Blocker", "Required", "Improvement", "Polish", "Post Launch"] as const;
export const categoryStatuses = ["Weak", "Improving", "Good", "Strong"] as const;

export type RiskLevel = (typeof riskLevels)[number];
export type ConfidenceLabel = (typeof confidenceLabels)[number];
export type RecommendationSeverity = (typeof recommendationSeverities)[number];
export type RecommendationType = (typeof recommendationTypes)[number];
export type CategoryStatus = (typeof categoryStatuses)[number];

export type CategoryScore = {
  category: ChecklistCategory;
  score: number;
  status: CategoryStatus;
  completed: number;
  total: number;
  pointsCompleted: number;
  pointsTotal: number;
};

export type ReadinessNarrative = {
  label: "Not Ready" | "Needs Work" | "Almost Ready" | "Launch Ready" | "Polished Launch";
  explanation: string;
  recommendedMindset: string;
  nextActionText: string;
};

export type LaunchRecommendation = {
  id: string;
  title: string;
  description: string;
  category: ChecklistCategory | "Project";
  severity: RecommendationSeverity;
  priority: 1 | 2 | 3 | 4 | 5;
  reason: string;
  actionLabel: string;
  relatedChecklistItemIds: string[];
  relatedPoints: number;
  type: RecommendationType;
};

export type ReportReadinessSection = {
  title: string;
  category: ChecklistCategory;
  score: number;
  status: CategoryStatus;
  explanation: string;
};

export type LaunchReadinessReport = {
  projectId: string;
  projectName: string;
  projectType: ProjectType;
  projectStatus: ProjectStatus;
  generatedAt: Date;
  overallScore: number;
  readinessLevel: ReadinessNarrative;
  riskLevel: RiskLevel;
  confidenceLabel: ConfidenceLabel;
  summary: string;
  requiredCompletionScore: number;
  criticalMissingCount: number;
  completedCount: number;
  totalCount: number;
  categoryScores: CategoryScore[];
  strongestCategories: CategoryScore[];
  weakestCategories: CategoryScore[];
  criticalBlockers: ChecklistItem[];
  recommendedActions: LaunchRecommendation[];
  nextBestActions: LaunchRecommendation[];
  polishOpportunities: LaunchRecommendation[];
  launchDayReadiness: ReportReadinessSection;
  postLaunchReadiness: ReportReadinessSection;
};

export type ProjectReportSummary = {
  projectId: string;
  projectName: string;
  projectType: ProjectType;
  projectStatus: ProjectStatus;
  overallScore: number;
  riskLevel: RiskLevel;
  confidenceLabel: ConfidenceLabel;
  requiredCompletionScore: number;
  criticalMissingCount: number;
  completedCount: number;
  totalCount: number;
  pendingCount: number;
  checklistGenerated: boolean;
  estimatedActionCount: number;
  summary: string;
};

export type ReportSnapshot = {
  id: string;
  projectId: string;
  ownerId: string;
  createdBy: string;
  projectName: string;
  projectType: ProjectType;
  projectStatus: ProjectStatus;
  overallScore: number;
  riskLevel: RiskLevel;
  confidenceLabel: ConfidenceLabel;
  requiredCompletionScore: number;
  criticalMissingCount: number;
  completedCount: number;
  totalCount: number;
  auditScore: number;
  auditStatus: string;
  auditLevel: string;
  auditCriticalIssues: number;
  strongestCategory: string;
  weakestCategory: string;
  topActionTitle: string;
  topActionSeverity: string;
  summary: string;
  createdAt: import("firebase/firestore").Timestamp | null;
};
