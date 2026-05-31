import type { CaptionPlatform, CaptionTone } from "./types";

export function normalizeHashtags(hashtags: string[]) {
  const seen = new Set<string>();
  return hashtags
    .map((tag) => tag.replace(/^#+/, "").trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 20);
}

export function formatHashtags(hashtags: string[], platform: CaptionPlatform) {
  if (["LinkedIn", "Email Short", "Website Update", "WhatsApp"].includes(platform)) {
    return normalizeHashtags(hashtags)
      .slice(0, platform === "LinkedIn" ? 3 : 0)
      .map((tag) => `#${tag}`)
      .join(" ");
  }

  return normalizeHashtags(hashtags)
    .map((tag) => `#${tag}`)
    .join(" ");
}

export function toneIntro(tone: CaptionTone) {
  const intros: Record<CaptionTone, string> = {
    Premium: "A polished launch is ready.",
    Professional: "We are pleased to announce a new release.",
    Playful: "Something new just landed.",
    Bold: "It is live.",
    Minimal: "Now live.",
    Cinematic: "The launch moment has arrived.",
    Friendly: "We are excited to share this with you.",
    "Gen Z": "New drop is live.",
    Elegant: "A refined new release is now available."
  };

  return intros[tone];
}

export function bulletList(items: string[]) {
  return items.filter(Boolean).map((item) => `- ${item}`).join("\n");
}

export function maybeLine(value: string) {
  return value.trim() ? `${value.trim()}\n\n` : "";
}

