import type { BrowserCategory, DeviceCategory, TrafficSource } from "./types";

export function sanitizePath(value: unknown) {
  const path = String(value || "").trim();
  if (!path || path.length > 300) return "";
  return path.startsWith("/") ? path : "";
}

export function getReferrerDomain(referrer: string | null) {
  if (!referrer) return "";
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    return host.slice(0, 120);
  } catch {
    return "";
  }
}

export function getTrafficSource(referrerDomain: string): TrafficSource {
  if (!referrerDomain) return "direct";
  if (referrerDomain.includes("google.")) return "google";
  if (referrerDomain.includes("instagram.")) return "instagram";
  if (referrerDomain.includes("youtube.") || referrerDomain === "youtu.be") return "youtube";
  if (referrerDomain === "x.com" || referrerDomain.includes("twitter.") || referrerDomain === "t.co") return "x";
  if (referrerDomain.includes("linkedin.")) return "linkedin";
  if (referrerDomain.includes("whatsapp.")) return "whatsapp";
  if (referrerDomain.includes("facebook.") || referrerDomain === "fb.com") return "facebook";
  if (referrerDomain.includes("reddit.")) return "reddit";
  return "other";
}

export function getDeviceCategory(userAgent: string | null): DeviceCategory {
  const ua = (userAgent || "").toLowerCase();
  if (!ua) return "unknown";
  if (/ipad|tablet|kindle|silk/.test(ua)) return "tablet";
  if (/mobile|iphone|android/.test(ua)) return "mobile";
  return "desktop";
}

export function getBrowserCategory(userAgent: string | null): BrowserCategory {
  const ua = (userAgent || "").toLowerCase();
  if (!ua) return "unknown";
  if (ua.includes("edg/")) return "edge";
  if (ua.includes("firefox/")) return "firefox";
  if (ua.includes("chrome/") || ua.includes("crios/")) return "chrome";
  if (ua.includes("safari/")) return "safari";
  return "other";
}

export function getCountryCode(value: string | null) {
  const code = String(value || "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : "";
}
