import type { Timestamp } from "firebase/firestore";
import type { DispatchStyleKey } from "./styles";

export const dispatchUpdateTypes = [
  "Launch",
  "New Feature",
  "Improvement",
  "Bug Fix",
  "Maintenance",
  "Coming Soon",
  "Milestone",
  "Version Release",
  "Pricing Update",
  "Announcement"
] as const;

export const dispatchStatuses = ["Draft", "Published", "Archived"] as const;

export type DispatchUpdateType = (typeof dispatchUpdateTypes)[number];
export type DispatchStatus = (typeof dispatchStatuses)[number];

export type DispatchPost = {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  updateType: DispatchUpdateType;
  status: DispatchStatus;
  version: string;
  tags: string[];
  coverImageUrl: string;
  linkedCaptionId: string;
  linkedDesignId: string;
  featured: boolean;
  pinned: boolean;
  publishedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  archivedAt: Timestamp | null;
  viewCount: number;
  shareCount: number;
};

export type DispatchPostFormValues = Omit<
  DispatchPost,
  "id" | "createdAt" | "updatedAt" | "publishedAt" | "archivedAt" | "viewCount" | "shareCount"
> & {
  postId?: string;
  publishedAt?: Timestamp | null;
  archivedAt?: Timestamp | null;
  viewCount?: number;
  shareCount?: number;
};

export type PublicSettings = {
  projectId: string;
  ownerId: string;
  publicSlug: string;
  isPublic: boolean;
  publicTitle: string;
  publicTagline: string;
  publicDescription: string;
  publicCta: string;
  publicUrl: string;
  dispatchStyleKey: DispatchStyleKey;
  showBranding: boolean;
  showTimeline: boolean;
  showSocialLinks: boolean;
  showLaunchScore: boolean;
  showReportsBadge: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type PublicSettingsFormValues = Omit<PublicSettings, "createdAt" | "updatedAt">;

export type PublicModerationStatus = "Active" | "Flagged" | "Disabled" | "Under Review";

export type PublicModerationFields = {
  moderationStatus: PublicModerationStatus;
  disabledByAdmin: boolean;
  disabledReason: string;
  disabledAt: Timestamp | null;
  reviewedAt: Timestamp | null;
  reviewedBy: string;
};

export type PublicLaunchPage = PublicSettingsFormValues & {
  projectName: string;
  projectType: string;
  logoUrl: string;
  brandColors: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
  };
  socialLinks: Record<string, string>;
  launchReadinessScore: number;
  viewCount: number;
  updatesViewCount: number;
  ctaClickCount: number;
  shareCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
} & PublicModerationFields;

export type PublicDispatchPost = {
  projectId: string;
  ownerId: string;
  postId: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  updateType: DispatchUpdateType;
  version: string;
  tags: string[];
  coverImageUrl: string;
  featured: boolean;
  pinned: boolean;
  publishedAt: Timestamp | null;
  updatedAt: Timestamp | null;
  viewCount: number;
  shareCount: number;
};
