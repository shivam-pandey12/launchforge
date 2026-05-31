import type { Timestamp } from "firebase/firestore";
import type { BrandTone, TypographyStyle, VisualStyle } from "@/lib/brand-vault/types";
import type { TemplatePlan } from "@/lib/templates/types";

export const designTypes = [
  "Launch Announcement",
  "Coming Soon",
  "Update Announcement",
  "New Feature",
  "Bug Fix",
  "Milestone",
  "YouTube Thumbnail",
  "Instagram Post",
  "Instagram Story",
  "X/Twitter Graphic",
  "LinkedIn Card",
  "Website Hero",
  "Dispatch Card"
] as const;

export const designFormats = [
  "Instagram Square",
  "Instagram Story",
  "YouTube Thumbnail",
  "X/Twitter Post",
  "LinkedIn Banner",
  "Website Hero Card",
  "Update Card",
  "Custom"
] as const;

export const designStatuses = ["Draft", "Saved", "Archived"] as const;

export const launchTemplateKeys = [
  "ivory-launch",
  "midnight-gold",
  "glass-startup",
  "founder-minimal",
  "game-launch",
  "update-dispatch",
  "bold-update-card",
  "coming-soon",
  "feature-drop",
  "social-proof-launch",
  "premium-saas-release",
  "editorial-product-drop",
  "cinematic-reveal",
  "founder-letter-card",
  "youtube-launch-cover",
  "story-teaser",
  "milestone-proof-card"
] as const;

export const layoutStyles = [
  "Editorial",
  "Split",
  "Poster",
  "Feature Grid",
  "Minimal",
  "Thumbnail"
] as const;

export const backgroundPatterns = [
  "Subtle Grid",
  "Soft Noise",
  "Plain",
  "Editorial Lines",
  "Glass Bands"
] as const;

export const borderStyles = ["Soft", "Strong", "None"] as const;

export type LaunchDesignType = (typeof designTypes)[number];
export type LaunchDesignFormat = (typeof designFormats)[number];
export type LaunchDesignStatus = (typeof designStatuses)[number];
export type LaunchTemplateKey = (typeof launchTemplateKeys)[number] | (string & {});
export type LaunchLayoutStyle = (typeof layoutStyles)[number];
export type LaunchBackgroundPattern = (typeof backgroundPatterns)[number];
export type LaunchBorderStyle = (typeof borderStyles)[number];

export type LaunchDesignContent = {
  headline: string;
  subheading: string;
  body: string;
  featureOne: string;
  featureTwo: string;
  featureThree: string;
  cta: string;
  url: string;
  badgeText: string;
  footerText: string;
  captionExcerpt: string;
};

export type LaunchDesignStyle = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  layoutStyle: LaunchLayoutStyle;
  visualStyle: VisualStyle;
  typographyStyle: TypographyStyle;
  brandTone: BrandTone;
  backgroundPattern: LaunchBackgroundPattern;
  borderStyle: LaunchBorderStyle;
};

export type LaunchDesignAssets = {
  logoUrl: string;
  screenshotUrl: string;
  backgroundImageUrl: string;
  iconUrl: string;
};

export type LaunchDesign = {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  designType: LaunchDesignType;
  format: LaunchDesignFormat;
  customWidth: number;
  customHeight: number;
  templateKey: LaunchTemplateKey;
  status: LaunchDesignStatus;
  content: LaunchDesignContent;
  style: LaunchDesignStyle;
  assets: LaunchDesignAssets;
  linkedCaptionId: string;
  exportedCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  lastExportedAt: Timestamp | null;
};

export type LaunchDesignFormValues = Omit<
  LaunchDesign,
  "id" | "createdAt" | "updatedAt" | "lastExportedAt" | "exportedCount" | "status"
> & {
  designId?: string;
  exportedCount?: number;
  status?: LaunchDesignStatus;
};

export type LaunchTemplate = {
  templateKey: LaunchTemplateKey;
  title: string;
  description: string;
  category: string;
  planRequired: TemplatePlan;
  isNew?: boolean;
  isFeatured?: boolean;
  pack?: string;
  designType: LaunchDesignType;
  supportedFormats: LaunchDesignFormat[];
  visualStyle: VisualStyle;
  recommendedTone: BrandTone;
  previewTags: string[];
  defaultContent: Partial<LaunchDesignContent>;
  layoutConfig: {
    layoutStyle: LaunchLayoutStyle;
    backgroundPattern: LaunchBackgroundPattern;
    borderStyle: LaunchBorderStyle;
  };
};

export type LaunchFormatPreset = {
  format: LaunchDesignFormat;
  width: number;
  height: number;
  description: string;
};
