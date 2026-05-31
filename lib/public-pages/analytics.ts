import { analyticsEventTypes, type AnalyticsEventType } from "@/lib/analytics/types";

export const publicAnalyticsEvents = analyticsEventTypes;

export type PublicAnalyticsEvent = AnalyticsEventType;

export type PublicAnalyticsPayload = {
  eventType: PublicAnalyticsEvent;
  publicSlug: string;
  postSlug?: string;
  path?: string;
};

export function isPublicAnalyticsEvent(value: unknown): value is PublicAnalyticsEvent {
  return publicAnalyticsEvents.includes(value as PublicAnalyticsEvent);
}

export function normalizeAnalyticsSlug(value: unknown) {
  const slug = String(value || "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug) ? slug : "";
}

export function getPublicAnalyticsSessionKey(payload: PublicAnalyticsPayload) {
  const publicSlug = normalizeAnalyticsSlug(payload.publicSlug);
  const postSlug = normalizeAnalyticsSlug(payload.postSlug);

  if (payload.eventType === "launch_page_view") return `launchforge_view_${publicSlug}`;
  if (payload.eventType === "updates_page_view") return `launchforge_updates_view_${publicSlug}`;
  if (payload.eventType === "post_view") return `launchforge_post_view_${publicSlug}_${postSlug}`;
  if (payload.eventType === "cta_click") return `launchforge_cta_${publicSlug}`;
  if (payload.eventType === "share_click") return `launchforge_share_${publicSlug}${postSlug ? `_${postSlug}` : ""}`;
  return `launchforge_copy_${publicSlug}${postSlug ? `_${postSlug}` : ""}`;
}

function shouldSkipSessionEvent(payload: PublicAnalyticsPayload, dedupe: boolean) {
  if (!dedupe || typeof window === "undefined") return false;
  const key = getPublicAnalyticsSessionKey(payload);
  try {
    if (window.sessionStorage.getItem(key)) return true;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Storage can be unavailable in strict privacy contexts; tracking stays best effort.
  }
  return false;
}

export async function trackPublicAnalytics(payload: PublicAnalyticsPayload, options: { dedupe?: boolean } = {}) {
  try {
    if (shouldSkipSessionEvent(payload, Boolean(options.dedupe))) return;
    const path = payload.path || (typeof window !== "undefined" ? window.location.pathname : "");
    await fetch("/api/public-analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, path }),
      keepalive: true
    });
  } catch {
    // Public analytics must never interrupt sharing or page reading.
  }
}
