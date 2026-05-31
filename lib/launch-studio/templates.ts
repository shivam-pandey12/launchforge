import type { LaunchDesignFormat, LaunchTemplate, LaunchTemplateKey } from "./types";

export const launchTemplates: LaunchTemplate[] = [
  {
    templateKey: "ivory-launch",
    title: "Ivory Launch",
    description: "Premium ivory launch poster with champagne detail and editorial hierarchy.",
    category: "Launch",
    planRequired: "free",
    isFeatured: true,
    pack: "Core",
    designType: "Launch Announcement",
    supportedFormats: ["Instagram Square", "LinkedIn Banner", "Website Hero Card", "Update Card"],
    visualStyle: "Ivory Premium",
    recommendedTone: "Premium",
    previewTags: ["Launch", "Editorial", "Premium"],
    defaultContent: {
      badgeText: "Now live",
      footerText: "Prepared with LaunchForge"
    },
    layoutConfig: {
      layoutStyle: "Editorial",
      backgroundPattern: "Subtle Grid",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "midnight-gold",
    title: "Midnight Gold",
    description: "Dark espresso launch card with gold accents for premium SaaS announcements.",
    category: "Launch",
    planRequired: "pro",
    isFeatured: true,
    pack: "Premium",
    designType: "Launch Announcement",
    supportedFormats: ["Instagram Square", "YouTube Thumbnail", "X/Twitter Post", "LinkedIn Banner"],
    visualStyle: "Midnight Gold",
    recommendedTone: "Cinematic",
    previewTags: ["Dark", "Gold", "SaaS"],
    defaultContent: {
      badgeText: "Launch ready",
      footerText: "Build quietly. Launch properly."
    },
    layoutConfig: {
      layoutStyle: "Split",
      backgroundPattern: "Soft Noise",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "glass-startup",
    title: "Glass Startup",
    description: "Clean glass-panel visual system for modern product updates.",
    category: "Feature",
    planRequired: "pro",
    pack: "Premium",
    designType: "New Feature",
    supportedFormats: ["Instagram Square", "X/Twitter Post", "LinkedIn Banner", "Website Hero Card"],
    visualStyle: "Glass Startup",
    recommendedTone: "Professional",
    previewTags: ["Glass", "Feature", "Startup"],
    defaultContent: {
      badgeText: "Feature drop",
      footerText: "A cleaner way to launch"
    },
    layoutConfig: {
      layoutStyle: "Feature Grid",
      backgroundPattern: "Glass Bands",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "founder-minimal",
    title: "Founder Minimal",
    description: "Minimal founder-style announcement with strong headline and calm details.",
    category: "Founder",
    planRequired: "free",
    pack: "Core",
    designType: "Milestone",
    supportedFormats: ["Instagram Square", "LinkedIn Banner", "Website Hero Card", "Update Card"],
    visualStyle: "Founder Minimal",
    recommendedTone: "Minimal",
    previewTags: ["Minimal", "Founder", "Clean"],
    defaultContent: {
      badgeText: "Founder update",
      footerText: "One focused release at a time"
    },
    layoutConfig: {
      layoutStyle: "Minimal",
      backgroundPattern: "Plain",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "game-launch",
    title: "Game Launch",
    description: "Bolder premium card for game drops, playable releases, and energetic reveals.",
    category: "Launch",
    planRequired: "pro",
    pack: "Premium",
    designType: "Launch Announcement",
    supportedFormats: ["Instagram Square", "Instagram Story", "YouTube Thumbnail", "X/Twitter Post"],
    visualStyle: "Game Launch",
    recommendedTone: "Bold",
    previewTags: ["Game", "Drop", "Reveal"],
    defaultContent: {
      badgeText: "New drop",
      footerText: "Ready to play"
    },
    layoutConfig: {
      layoutStyle: "Poster",
      backgroundPattern: "Editorial Lines",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "update-dispatch",
    title: "Update Dispatch Basic",
    description: "Structured changelog card for fixes, versions, and release notes.",
    category: "Update",
    planRequired: "free",
    pack: "Core",
    designType: "Update Announcement",
    supportedFormats: ["Instagram Square", "Update Card", "LinkedIn Banner", "Website Hero Card"],
    visualStyle: "Editorial Launch",
    recommendedTone: "Professional",
    previewTags: ["Update", "Changelog", "Release"],
    defaultContent: {
      badgeText: "Product update",
      footerText: "Version notes"
    },
    layoutConfig: {
      layoutStyle: "Feature Grid",
      backgroundPattern: "Subtle Grid",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "bold-update-card",
    title: "Bold Update Card",
    description: "Punchy update graphic for high-visibility feature releases, fixes, and milestone notes.",
    category: "Update",
    planRequired: "pro",
    isNew: true,
    pack: "Premium",
    designType: "Update Announcement",
    supportedFormats: ["Instagram Square", "X/Twitter Post", "LinkedIn Banner", "Update Card"],
    visualStyle: "Game Launch",
    recommendedTone: "Bold",
    previewTags: ["Bold", "Update", "Release"],
    defaultContent: {
      badgeText: "Update live",
      footerText: "Sharper launch momentum"
    },
    layoutConfig: {
      layoutStyle: "Poster",
      backgroundPattern: "Editorial Lines",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "coming-soon",
    title: "Coming Soon Simple",
    description: "Soft teaser layout for pre-launch announcements and waitlist openings.",
    category: "Pre-launch",
    planRequired: "free",
    pack: "Core",
    designType: "Coming Soon",
    supportedFormats: ["Instagram Square", "Instagram Story", "X/Twitter Post", "Website Hero Card"],
    visualStyle: "Ivory Premium",
    recommendedTone: "Elegant",
    previewTags: ["Teaser", "Waitlist", "Pre-launch"],
    defaultContent: {
      badgeText: "Coming soon",
      footerText: "The launch is being prepared"
    },
    layoutConfig: {
      layoutStyle: "Poster",
      backgroundPattern: "Soft Noise",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "feature-drop",
    title: "Feature Drop",
    description: "Feature-led card with bullets, screenshot space, and clear CTA.",
    category: "Feature",
    planRequired: "pro",
    pack: "Premium",
    designType: "New Feature",
    supportedFormats: ["Instagram Square", "YouTube Thumbnail", "LinkedIn Banner", "Update Card"],
    visualStyle: "Clean Tool",
    recommendedTone: "Friendly",
    previewTags: ["Feature", "Bullets", "CTA"],
    defaultContent: {
      badgeText: "New feature",
      footerText: "Built for cleaner launches"
    },
    layoutConfig: {
      layoutStyle: "Feature Grid",
      backgroundPattern: "Glass Bands",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "social-proof-launch",
    title: "Social Proof Launch",
    description: "Launch card with a proof-led CTA, status badges, and trust-focused hierarchy.",
    category: "Launch",
    planRequired: "pro",
    isNew: true,
    pack: "Premium",
    designType: "Launch Announcement",
    supportedFormats: ["Instagram Square", "LinkedIn Banner", "X/Twitter Post"],
    visualStyle: "Ivory Premium",
    recommendedTone: "Professional",
    previewTags: ["Proof", "Trust", "CTA"],
    defaultContent: {
      badgeText: "Public launch",
      footerText: "Trusted launch signals"
    },
    layoutConfig: {
      layoutStyle: "Split",
      backgroundPattern: "Subtle Grid",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "premium-saas-release",
    title: "Premium SaaS Release",
    description: "A polished release card for SaaS updates, pricing pages, and version launches.",
    category: "SaaS",
    planRequired: "studio",
    isFeatured: true,
    pack: "Studio",
    designType: "Update Announcement",
    supportedFormats: ["Instagram Square", "LinkedIn Banner", "Website Hero Card", "Update Card"],
    visualStyle: "Midnight Gold",
    recommendedTone: "Premium",
    previewTags: ["SaaS", "Premium", "Release"],
    defaultContent: {
      badgeText: "Release note",
      footerText: "A stronger launch system"
    },
    layoutConfig: {
      layoutStyle: "Editorial",
      backgroundPattern: "Soft Noise",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "editorial-product-drop",
    title: "Editorial Product Drop",
    description: "Magazine-style product drop layout with elegant type and warm spacing.",
    category: "Editorial",
    planRequired: "studio",
    isNew: true,
    pack: "Studio",
    designType: "Launch Announcement",
    supportedFormats: ["Instagram Square", "Website Hero Card", "LinkedIn Banner"],
    visualStyle: "Editorial Launch",
    recommendedTone: "Elegant",
    previewTags: ["Editorial", "Product", "Drop"],
    defaultContent: {
      badgeText: "Product drop",
      footerText: "Designed for a cleaner first impression"
    },
    layoutConfig: {
      layoutStyle: "Editorial",
      backgroundPattern: "Plain",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "cinematic-reveal",
    title: "Cinematic Reveal",
    description: "High-impact reveal card for trailers, video launches, and bold announcements.",
    category: "Launch",
    planRequired: "studio",
    pack: "Studio",
    designType: "YouTube Thumbnail",
    supportedFormats: ["YouTube Thumbnail", "Instagram Story", "X/Twitter Post"],
    visualStyle: "Midnight Gold",
    recommendedTone: "Cinematic",
    previewTags: ["Reveal", "Video", "Cinematic"],
    defaultContent: {
      badgeText: "Reveal",
      footerText: "The launch is live"
    },
    layoutConfig: {
      layoutStyle: "Thumbnail",
      backgroundPattern: "Editorial Lines",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "founder-letter-card",
    title: "LinkedIn Founder Card",
    description: "Founder-note visual for LinkedIn updates, milestones, and transparent launch notes.",
    category: "Founder",
    planRequired: "pro",
    pack: "Premium",
    designType: "Milestone",
    supportedFormats: ["LinkedIn Banner", "Instagram Square", "Website Hero Card"],
    visualStyle: "Founder Minimal",
    recommendedTone: "Minimal",
    previewTags: ["Founder", "Letter", "Milestone"],
    defaultContent: {
      badgeText: "Founder note",
      footerText: "Built in public, shipped with care"
    },
    layoutConfig: {
      layoutStyle: "Minimal",
      backgroundPattern: "Plain",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "youtube-launch-cover",
    title: "YouTube Launch Thumbnail",
    description: "Thumbnail-ready layout with strong headline space and readable CTA zones.",
    category: "Platform",
    planRequired: "pro",
    pack: "Premium",
    designType: "YouTube Thumbnail",
    supportedFormats: ["YouTube Thumbnail"],
    visualStyle: "Glass Startup",
    recommendedTone: "Bold",
    previewTags: ["YouTube", "Thumbnail", "Launch"],
    defaultContent: {
      badgeText: "New video",
      footerText: "Launch breakdown"
    },
    layoutConfig: {
      layoutStyle: "Thumbnail",
      backgroundPattern: "Glass Bands",
      borderStyle: "Strong"
    }
  },
  {
    templateKey: "story-teaser",
    title: "Social Story Pack",
    description: "Tall mobile-first teaser for Instagram stories and launch countdowns.",
    category: "Platform",
    planRequired: "free",
    isNew: true,
    pack: "Core",
    designType: "Instagram Story",
    supportedFormats: ["Instagram Story"],
    visualStyle: "Ivory Premium",
    recommendedTone: "Friendly",
    previewTags: ["Story", "Teaser", "Mobile"],
    defaultContent: {
      badgeText: "Soon",
      footerText: "Follow the launch"
    },
    layoutConfig: {
      layoutStyle: "Poster",
      backgroundPattern: "Subtle Grid",
      borderStyle: "Soft"
    }
  },
  {
    templateKey: "milestone-proof-card",
    title: "Product Milestone",
    description: "Proof-led milestone card for traction, user count, launch stats, and wins.",
    category: "Milestone",
    planRequired: "studio",
    pack: "Studio",
    designType: "Milestone",
    supportedFormats: ["Instagram Square", "LinkedIn Banner", "Update Card"],
    visualStyle: "Clean Tool",
    recommendedTone: "Professional",
    previewTags: ["Milestone", "Proof", "Update"],
    defaultContent: {
      badgeText: "Milestone",
      footerText: "Launch progress, clearly tracked"
    },
    layoutConfig: {
      layoutStyle: "Feature Grid",
      backgroundPattern: "Subtle Grid",
      borderStyle: "Soft"
    }
  }
];

export function getLaunchTemplate(templateKey: LaunchTemplateKey | string) {
  return launchTemplates.find((template) => template.templateKey === templateKey) || launchTemplates[0];
}

export function getTemplatesForFormat(format: LaunchDesignFormat) {
  if (format === "Custom") return launchTemplates;
  return launchTemplates.filter((template) => template.supportedFormats.includes(format));
}
