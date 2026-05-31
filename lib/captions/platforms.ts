import type { CaptionPlatform } from "./types";

export const platformLimits: Record<CaptionPlatform, number> = {
  Instagram: 2200,
  "YouTube Description": 5000,
  "YouTube Community": 1500,
  "X/Twitter": 280,
  LinkedIn: 3000,
  WhatsApp: 1000,
  "Website Update": 1500,
  "Email Short": 1200,
  Generic: 2000
};

export function getPlatformGuidance(platform: CaptionPlatform) {
  const guidance: Record<CaptionPlatform, string> = {
    Instagram: "Medium length, clear line breaks, hashtags included.",
    "YouTube Description": "Longer description with intro, bullets, links, and hashtags.",
    "YouTube Community": "Short-to-medium update with a friendly launch note.",
    "X/Twitter": "Keep it under 280 characters when possible.",
    LinkedIn: "Professional founder/product language with fewer hashtags.",
    WhatsApp: "Short, direct, and easy to forward.",
    "Website Update": "Clean changelog-style copy for a product page.",
    "Email Short": "Subject-like headline plus a concise body.",
    Generic: "Flexible caption for reuse across channels."
  };

  return guidance[platform];
}

