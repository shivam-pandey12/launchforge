import type { LaunchProject } from "@/types/project";

export const launchHealthModuleKeys = [
  "radar",
  "audit",
  "brand",
  "captions",
  "studio",
  "dispatch",
  "profile"
] as const;

export type LaunchHealthModuleKey = (typeof launchHealthModuleKeys)[number];

export type LaunchHealthLevel =
  | "Fragile Launch"
  | "Foundation Needed"
  | "Launch Building"
  | "Launch Ready"
  | "Launch System Strong";

export type LaunchHealthRisk =
  | "Critical Risk"
  | "High Risk"
  | "Medium Risk"
  | "Low Risk"
  | "Strong Position";

export type LaunchHealthModuleStatus =
  | "Not Started"
  | "Needs Work"
  | "In Progress"
  | "Ready"
  | "Strong";

export type LaunchHealthBreakdownEntry = {
  key: LaunchHealthModuleKey;
  label: string;
  score: number;
  weight: number;
  weightedScore: number;
  status: LaunchHealthModuleStatus;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  detail: string;
};

export type LaunchHealthRecommendation = {
  id: string;
  title: string;
  description: string;
  moduleKey: LaunchHealthModuleKey;
  priority: number;
  actionLabel: string;
  href: string;
};

export type LaunchHealthBlocker = {
  id: string;
  title: string;
  description: string;
  severity: "Critical" | "High" | "Medium";
  href: string;
};

export type LaunchHealthReport = {
  projectId: string;
  projectName: string;
  generatedAt: Date;
  score: number;
  level: LaunchHealthLevel;
  risk: LaunchHealthRisk;
  summary: string;
  breakdown: LaunchHealthBreakdownEntry[];
  strongestAreas: LaunchHealthBreakdownEntry[];
  weakestAreas: LaunchHealthBreakdownEntry[];
  blockers: LaunchHealthBlocker[];
  recommendations: LaunchHealthRecommendation[];
  nextBestActions: LaunchHealthRecommendation[];
};

export type LaunchHealthInputs = {
  project: LaunchProject;
  brandScore?: number;
  savedCaptionCount?: number;
  savedDesignCount?: number;
  exportedDesignCount?: number;
  dispatchSettingsSaved?: boolean;
  dispatchPublic?: boolean;
  publishedDispatchCount?: number;
};
