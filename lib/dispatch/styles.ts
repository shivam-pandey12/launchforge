import type { TemplatePlan } from "@/lib/templates/types";

export const dispatchStyleKeys = [
  "clean-timeline",
  "ivory-dispatch",
  "midnight-release",
  "founder-journal",
  "product-updates-pro",
  "editorial-launch-room",
  "cinematic-updates",
  "premium-saas-changelog"
] as const;

export type DispatchStyleKey = (typeof dispatchStyleKeys)[number];

export type DispatchStylePreset = {
  styleKey: DispatchStyleKey;
  title: string;
  description: string;
  category: string;
  planRequired: TemplatePlan;
  visualStyle: string;
  tags: string[];
  isNew?: boolean;
  isFeatured?: boolean;
  previewTone: "light" | "dark";
};

export const defaultDispatchStyleKey: DispatchStyleKey = "clean-timeline";

export const dispatchStylePresets: DispatchStylePreset[] = [
  {
    styleKey: "clean-timeline",
    title: "Clean Timeline",
    description: "A readable ivory launch page with a simple timeline and warm dividers.",
    category: "Timeline",
    planRequired: "free",
    visualStyle: "Ivory Premium",
    tags: ["timeline", "clean", "free"],
    isFeatured: true,
    previewTone: "light"
  },
  {
    styleKey: "ivory-dispatch",
    title: "Ivory Dispatch",
    description: "Editorial public page styling with parchment cards and champagne badges.",
    category: "Editorial",
    planRequired: "free",
    visualStyle: "Editorial Launch",
    tags: ["editorial", "ivory"],
    previewTone: "light"
  },
  {
    styleKey: "midnight-release",
    title: "Midnight Release",
    description: "Dark espresso public launch page with gold highlights and premium release framing.",
    category: "Launch",
    planRequired: "pro",
    visualStyle: "Midnight Gold",
    tags: ["dark", "release", "premium"],
    isFeatured: true,
    previewTone: "dark"
  },
  {
    styleKey: "founder-journal",
    title: "Founder Journal",
    description: "Minimal founder-style timeline for transparent launch notes and updates.",
    category: "Founder",
    planRequired: "pro",
    visualStyle: "Founder Minimal",
    tags: ["founder", "journal"],
    previewTone: "light"
  },
  {
    styleKey: "product-updates-pro",
    title: "Product Updates Pro",
    description: "Structured update cards for changelogs, version notes, and product releases.",
    category: "Updates",
    planRequired: "pro",
    visualStyle: "Clean Tool",
    tags: ["updates", "changelog", "pro"],
    previewTone: "light"
  },
  {
    styleKey: "editorial-launch-room",
    title: "Editorial Launch Room",
    description: "Premium report-like public launch page with elegant sections and refined hierarchy.",
    category: "Editorial",
    planRequired: "studio",
    visualStyle: "Editorial Launch",
    tags: ["studio", "editorial", "launch"],
    isNew: true,
    previewTone: "light"
  },
  {
    styleKey: "cinematic-updates",
    title: "Cinematic Updates",
    description: "High-contrast update page for trailers, game drops, and bold launch stories.",
    category: "Launch",
    planRequired: "studio",
    visualStyle: "Midnight Gold",
    tags: ["cinematic", "dark", "story"],
    previewTone: "dark"
  },
  {
    styleKey: "premium-saas-changelog",
    title: "Premium SaaS Changelog",
    description: "Client-ready SaaS changelog styling with score cards and polished badges.",
    category: "SaaS",
    planRequired: "studio",
    visualStyle: "Glass Startup",
    tags: ["saas", "changelog", "studio"],
    isFeatured: true,
    previewTone: "light"
  }
];

export function isDispatchStyleKey(value: unknown): value is DispatchStyleKey {
  return dispatchStyleKeys.includes(value as DispatchStyleKey);
}

export function getDispatchStylePreset(styleKey?: string | null) {
  return dispatchStylePresets.find((style) => style.styleKey === styleKey) || dispatchStylePresets[0];
}
