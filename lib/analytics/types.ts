import type { Timestamp } from "firebase/firestore";
import type { LaunchProject } from "@/types/project";
import type { PublicDispatchPost, PublicLaunchPage, PublicSettings } from "@/lib/dispatch/types";

export const analyticsEventTypes = [
  "launch_page_view",
  "updates_page_view",
  "post_view",
  "cta_click",
  "share_click",
  "copy_link"
] as const;

export type AnalyticsEventType = (typeof analyticsEventTypes)[number];

export const analyticsRangeOptions = ["7d", "30d", "90d", "all"] as const;
export type AnalyticsRange = (typeof analyticsRangeOptions)[number];

export const trafficSources = [
  "direct",
  "google",
  "instagram",
  "youtube",
  "x",
  "linkedin",
  "whatsapp",
  "facebook",
  "reddit",
  "other"
] as const;
export type TrafficSource = (typeof trafficSources)[number];

export const deviceCategories = ["desktop", "mobile", "tablet", "unknown"] as const;
export type DeviceCategory = (typeof deviceCategories)[number];

export const browserCategories = ["chrome", "safari", "firefox", "edge", "other", "unknown"] as const;
export type BrowserCategory = (typeof browserCategories)[number];

export type AnalyticsCounterMap<T extends string> = Partial<Record<T, number>>;

export type AnalyticsDailyRollup = {
  id: string;
  publicSlug: string;
  projectId: string;
  ownerId: string;
  dayKey: string;
  monthKey: string;
  path: string;
  launchPageViews: number;
  updatesPageViews: number;
  postViews: number;
  ctaClicks: number;
  shareClicks: number;
  copyLinks: number;
  totalEvents: number;
  sourceCounts: AnalyticsCounterMap<TrafficSource>;
  deviceCounts: AnalyticsCounterMap<DeviceCategory>;
  browserCounts: AnalyticsCounterMap<BrowserCategory>;
  countryCounts: Record<string, number>;
  updatedAt: Timestamp | null;
};

export type PostAnalyticsDailyRollup = {
  id: string;
  publicSlug: string;
  postSlug: string;
  projectId: string;
  ownerId: string;
  dayKey: string;
  monthKey: string;
  postViews: number;
  shareClicks: number;
  copyLinks: number;
  totalEvents: number;
  sourceCounts: AnalyticsCounterMap<TrafficSource>;
  deviceCounts: AnalyticsCounterMap<DeviceCategory>;
  browserCounts: AnalyticsCounterMap<BrowserCategory>;
  countryCounts: Record<string, number>;
  updatedAt: Timestamp | null;
};

export type AnalyticsSeriesPoint = {
  dayKey: string;
  views: number;
  ctaClicks: number;
  shares: number;
};

export type AnalyticsTotals = {
  launchViews: number;
  updatesViews: number;
  postViews: number;
  totalViews: number;
  ctaClicks: number;
  shareClicks: number;
  copyLinks: number;
  shareActions: number;
  totalEvents: number;
  ctaRate: number;
  shareRate: number;
};

export type AnalyticsProjectRecord = {
  project: LaunchProject;
  settings: PublicSettings | null;
  publicPage: PublicLaunchPage | null;
  posts: PublicDispatchPost[];
  daily: AnalyticsDailyRollup[];
  postDaily: Record<string, PostAnalyticsDailyRollup[]>;
  totals: AnalyticsTotals;
  series: AnalyticsSeriesPoint[];
  topSource: TrafficSource | "none";
  topDevice: DeviceCategory | "none";
  topPost: PublicDispatchPost | null;
};

export type AnalyticsSummary = {
  records: AnalyticsProjectRecord[];
  totals: AnalyticsTotals;
  series: AnalyticsSeriesPoint[];
  sourceCounts: AnalyticsCounterMap<TrafficSource>;
  deviceCounts: AnalyticsCounterMap<DeviceCategory>;
  browserCounts: AnalyticsCounterMap<BrowserCategory>;
  topPosts: Array<{
    project: LaunchProject;
    post: PublicDispatchPost;
    views: number;
    shares: number;
  }>;
  publicPageCount: number;
};
