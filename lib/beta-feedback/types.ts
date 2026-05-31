import type { Timestamp } from "firebase/firestore";

export const betaFeedbackCategories = [
  "Bug",
  "Confusing UX",
  "Feature Request",
  "Design Feedback",
  "Pricing Feedback",
  "Other"
] as const;

export const betaFeedbackModules = [
  "Dashboard",
  "Projects",
  "Launch Radar",
  "Launch Health",
  "Audits",
  "Reports",
  "Brand Vault",
  "Captions",
  "Launch Studio",
  "Dispatch",
  "Templates",
  "Billing",
  "Admin",
  "Team/Client",
  "Public Pages",
  "Other"
] as const;

export const betaFeedbackStatuses = ["New", "Reviewed", "Planned", "Fixed", "Closed"] as const;

export type BetaFeedbackCategory = (typeof betaFeedbackCategories)[number];
export type BetaFeedbackModule = (typeof betaFeedbackModules)[number];
export type BetaFeedbackStatus = (typeof betaFeedbackStatuses)[number];

export type BetaFeedback = {
  id: string;
  userId: string;
  email: string;
  name: string;
  category: BetaFeedbackCategory;
  module: BetaFeedbackModule;
  rating: number | null;
  message: string;
  pagePath: string;
  status: BetaFeedbackStatus;
  adminNotes: string;
  userAgentCategory: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type BetaFeedbackInput = {
  userId: string;
  email: string;
  name: string;
  category: BetaFeedbackCategory;
  module: BetaFeedbackModule;
  rating: number | null;
  message: string;
  pagePath: string;
  userAgentCategory: string;
};
