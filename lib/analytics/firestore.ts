import { Timestamp, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";
import type {
  AnalyticsDailyRollup,
  BrowserCategory,
  DeviceCategory,
  PostAnalyticsDailyRollup,
  TrafficSource
} from "./types";

function numberValue(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeCounterMap<T extends string>(value: unknown) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([, count]) => typeof count === "number" && Number.isFinite(count))
      .map(([key, count]) => [key, Number(count)])
  ) as Partial<Record<T, number>>;
}

export function normalizeAnalyticsDailyRollup(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): AnalyticsDailyRollup {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    publicSlug: stringValue(data.publicSlug),
    projectId: stringValue(data.projectId),
    ownerId: stringValue(data.ownerId),
    dayKey: stringValue(data.dayKey || snapshot.id),
    monthKey: stringValue(data.monthKey),
    path: stringValue(data.path),
    launchPageViews: numberValue(data.launchPageViews),
    updatesPageViews: numberValue(data.updatesPageViews),
    postViews: numberValue(data.postViews),
    ctaClicks: numberValue(data.ctaClicks),
    shareClicks: numberValue(data.shareClicks),
    copyLinks: numberValue(data.copyLinks),
    totalEvents: numberValue(data.totalEvents),
    sourceCounts: safeCounterMap<TrafficSource>(data.sourceCounts),
    deviceCounts: safeCounterMap<DeviceCategory>(data.deviceCounts),
    browserCounts: safeCounterMap<BrowserCategory>(data.browserCounts),
    countryCounts: safeCounterMap<string>(data.countryCounts),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export function normalizePostAnalyticsDailyRollup(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): PostAnalyticsDailyRollup {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    publicSlug: stringValue(data.publicSlug),
    postSlug: stringValue(data.postSlug),
    projectId: stringValue(data.projectId),
    ownerId: stringValue(data.ownerId),
    dayKey: stringValue(data.dayKey || snapshot.id),
    monthKey: stringValue(data.monthKey),
    postViews: numberValue(data.postViews),
    shareClicks: numberValue(data.shareClicks),
    copyLinks: numberValue(data.copyLinks),
    totalEvents: numberValue(data.totalEvents),
    sourceCounts: safeCounterMap<TrafficSource>(data.sourceCounts),
    deviceCounts: safeCounterMap<DeviceCategory>(data.deviceCounts),
    browserCounts: safeCounterMap<BrowserCategory>(data.browserCounts),
    countryCounts: safeCounterMap<string>(data.countryCounts),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}
