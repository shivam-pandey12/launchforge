import type { PlanId } from "@/lib/billing/types";

export const templateModules = ["captions", "launch-studio", "dispatch-page", "dispatch-post"] as const;
export const templateActions = ["previewed", "selected", "generated", "saved", "exported", "published"] as const;

export type TemplateModule = (typeof templateModules)[number];
export type TemplateAction = (typeof templateActions)[number];
export type TemplatePlan = PlanId;

export type TemplateMetadata = {
  templateKey: string;
  title: string;
  description: string;
  category: string;
  module: TemplateModule;
  supportedProjectTypes: string[];
  supportedPlatforms?: string[];
  supportedFormats?: string[];
  tone?: string;
  visualStyle?: string;
  planRequired: TemplatePlan;
  tags: string[];
  isPremium: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  previewText?: string;
  previewData?: Record<string, string | number | boolean | string[]>;
  staticVersion: string;
};

export type TemplateFilters = {
  module?: TemplateModule | "all";
  category?: string;
  planRequired?: TemplatePlan | "all";
  projectType?: string;
  tone?: string;
  platform?: string;
  format?: string;
  visualStyle?: string;
  tag?: string;
  query?: string;
  freeOnly?: boolean;
  premiumOnly?: boolean;
  featuredOnly?: boolean;
  newOnly?: boolean;
};

export type TemplateUsageInput = {
  userId: string;
  projectId: string;
  module: TemplateModule;
  templateKey: string;
  action: TemplateAction;
  planAtUse: PlanId;
};
