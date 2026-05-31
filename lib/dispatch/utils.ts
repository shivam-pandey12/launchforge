import { dispatchStatuses, dispatchUpdateTypes, type DispatchStatus, type DispatchUpdateType } from "./types";

export function normalizeTags(tags: string[]) {
  const seen = new Set<string>();
  return tags
    .map((tag) => tag.replace(/^#/, "").trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12);
}

export function safeOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

export function safeUpdateType(value: unknown): DispatchUpdateType {
  return safeOption(value, dispatchUpdateTypes, "Announcement");
}

export function safeDispatchStatus(value: unknown): DispatchStatus {
  return safeOption(value, dispatchStatuses, "Draft");
}

export function safeString(value: unknown) {
  return String(value || "");
}

export function safeBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

export function safeNumber(value: unknown) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number : 0;
}

export function validateOptionalUrl(value: string, label: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return null;
  return `${label} must start with http:// or https://.`;
}

export function publicPath(publicSlug: string) {
  return `/launch/${publicSlug}`;
}

export function publicPostPath(publicSlug: string, postSlug: string) {
  return `/launch/${publicSlug}/updates/${postSlug}`;
}

export function absolutePublicUrl(path: string) {
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}
