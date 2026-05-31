import type { BrandTone, TypographyStyle, VisualStyle } from "@/lib/brand-vault/types";
import {
  backgroundPatterns,
  borderStyles,
  designFormats,
  designStatuses,
  designTypes,
  layoutStyles,
  type LaunchBackgroundPattern,
  type LaunchBorderStyle,
  type LaunchDesignFormat,
  type LaunchDesignStatus,
  type LaunchDesignType,
  type LaunchLayoutStyle,
  type LaunchTemplateKey
} from "./types";
import { brandTones, typographyStyles, visualStyles } from "@/lib/brand-vault/types";

export function safeOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

export function safeDesignType(value: unknown): LaunchDesignType {
  return safeOption(value, designTypes, "Launch Announcement");
}

export function safeFormat(value: unknown): LaunchDesignFormat {
  return safeOption(value, designFormats, "Instagram Square");
}

export function safeTemplateKey(value: unknown): LaunchTemplateKey {
  const key = String(value || "").trim();
  return key || "ivory-launch";
}

export function safeDesignStatus(value: unknown): LaunchDesignStatus {
  return safeOption(value, designStatuses, "Saved");
}

export function safeLayoutStyle(value: unknown): LaunchLayoutStyle {
  return safeOption(value, layoutStyles, "Editorial");
}

export function safeBackgroundPattern(value: unknown): LaunchBackgroundPattern {
  return safeOption(value, backgroundPatterns, "Subtle Grid");
}

export function safeBorderStyle(value: unknown): LaunchBorderStyle {
  return safeOption(value, borderStyles, "Soft");
}

export function safeTypographyStyle(value: unknown): TypographyStyle {
  return safeOption(value, typographyStyles, "Premium Mixed");
}

export function safeVisualStyle(value: unknown): VisualStyle {
  return safeOption(value, visualStyles, "Ivory Premium");
}

export function safeBrandTone(value: unknown): BrandTone {
  return safeOption(value, brandTones, "Premium");
}

export function isHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function safeColor(value: unknown, fallback: string) {
  const color = String(value || "").trim();
  return isHexColor(color) ? color : fallback;
}

export function truncateText(value: string, length: number) {
  const text = value.trim();
  if (text.length <= length) return text;
  return `${text.slice(0, Math.max(0, length - 1)).trim()}...`;
}

export function slugForFilename(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  return slug || "launch-design";
}

export function designDownloadName(projectSlug: string, title: string) {
  return `launchforge-${slugForFilename(projectSlug)}-${slugForFilename(title)}.png`;
}

export function firstUsefulText(...values: string[]) {
  return values.find((value) => value.trim())?.trim() || "";
}
