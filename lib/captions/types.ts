import type { Timestamp } from "firebase/firestore";
import type { BrandTone } from "@/lib/brand-vault/types";
import type { TemplatePlan } from "@/lib/templates/types";

export const captionTypes = [
  "Launch Announcement",
  "Beta Launch",
  "Coming Soon",
  "New Feature Update",
  "Bug Fix Update",
  "Major Version Release",
  "Maintenance Notice",
  "Product Milestone",
  "Waitlist Open",
  "Pricing Update",
  "Short Promo",
  "Website Update",
  "Email Short"
] as const;

export const captionPlatforms = [
  "Instagram",
  "YouTube Description",
  "YouTube Community",
  "X/Twitter",
  "LinkedIn",
  "WhatsApp",
  "Website Update",
  "Email Short",
  "Generic"
] as const;

export const captionTones = [
  "Premium",
  "Professional",
  "Playful",
  "Bold",
  "Minimal",
  "Cinematic",
  "Friendly",
  "Gen Z",
  "Elegant"
] as const;

export const captionStatuses = ["Draft", "Saved", "Archived"] as const;

export type CaptionType = (typeof captionTypes)[number];
export type CaptionPlatform = (typeof captionPlatforms)[number];
export type CaptionTone = (typeof captionTones)[number];
export type CaptionStatus = (typeof captionStatuses)[number];

export type CaptionVariables = {
  headline: string;
  projectName: string;
  tagline: string;
  audience: string;
  launchDate: string;
  featureOne: string;
  featureTwo: string;
  featureThree: string;
  updateSummary: string;
  version: string;
  cta: string;
  link: string;
  customNote: string;
};

export type Caption = {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  captionType: CaptionType;
  platform: CaptionPlatform;
  tone: CaptionTone;
  templateKey: string;
  content: string;
  variables: CaptionVariables;
  hashtags: string[];
  status: CaptionStatus;
  copiedCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  lastCopiedAt: Timestamp | null;
};

export type CaptionFormValues = {
  captionId?: string;
  title: string;
  captionType: CaptionType;
  platform: CaptionPlatform;
  tone: CaptionTone;
  templateKey: string;
  variables: CaptionVariables;
  hashtags: string[];
  content: string;
};

export type CaptionTemplate = {
  templateKey: string;
  captionType: CaptionType;
  platform: CaptionPlatform;
  tone?: CaptionTone;
  category?: string;
  planRequired?: TemplatePlan;
  tags?: string[];
  isNew?: boolean;
  isFeatured?: boolean;
  title: string;
  description: string;
  requiredFields: Array<keyof CaptionVariables>;
  optionalFields: Array<keyof CaptionVariables>;
  maxRecommendedLength: number;
  render: (variables: CaptionVariables, hashtags: string[], tone: CaptionTone, platform: CaptionPlatform) => string;
};

export function brandToneToCaptionTone(tone?: BrandTone | string): CaptionTone {
  return captionTones.includes(tone as CaptionTone) ? (tone as CaptionTone) : "Premium";
}
