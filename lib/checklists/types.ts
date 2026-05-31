import type { Timestamp } from "firebase/firestore";
import type { ProjectType } from "@/types/project";

export const checklistCategories = [
  "SEO",
  "Design",
  "Legal",
  "Analytics",
  "Performance",
  "Mobile",
  "Payment",
  "Social",
  "Content",
  "Trust",
  "Launch Day",
  "Post Launch"
] as const;

export const checklistPhases = ["Pre-launch", "Launch Day", "Post-launch"] as const;
export const checklistDifficulties = ["Easy", "Medium", "Hard"] as const;

export type ChecklistCategory = (typeof checklistCategories)[number];
export type ChecklistPhase = (typeof checklistPhases)[number];
export type ChecklistDifficulty = (typeof checklistDifficulties)[number];

export type ChecklistTemplateItem = {
  templateKey: string;
  title: string;
  description: string;
  category: ChecklistCategory;
  points: number;
  required: boolean;
  critical: boolean;
  difficulty: ChecklistDifficulty;
  estimatedTime: string;
  helpText: string;
  howToComplete: string;
  order: number;
  phase: ChecklistPhase;
  applicableProjectTypes?: ProjectType[];
};

export type ChecklistItem = ChecklistTemplateItem & {
  id: string;
  projectId: string;
  ownerId: string;
  completed: boolean;
  completedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  source: "template";
};

export type ChecklistStats = {
  readinessScore: number;
  completedCount: number;
  totalCount: number;
  requiredTotal: number;
  requiredCompleted: number;
  criticalMissingCount: number;
  completedPoints: number;
  totalPoints: number;
  pendingCount: number;
};

export type CategoryProgress = {
  category: ChecklistCategory;
  completed: number;
  total: number;
  percentage: number;
  pointsCompleted: number;
  pointsTotal: number;
};

export type ReadinessLevel =
  | "Not Ready"
  | "Needs Work"
  | "Almost Ready"
  | "Launch Ready"
  | "Polished Launch";

export type ChecklistFilterStatus =
  | "All"
  | "Incomplete"
  | "Completed"
  | "Required"
  | "Critical";
