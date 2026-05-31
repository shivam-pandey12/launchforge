import { platformLimits } from "./platforms";
import { bulletList, formatHashtags, maybeLine, toneIntro } from "./utils";
import type { CaptionTemplate } from "./types";

function features(v: Parameters<CaptionTemplate["render"]>[0]) {
  return bulletList([v.featureOne, v.featureTwo, v.featureThree]);
}

function linkLine(cta: string, link: string) {
  if (!link) return cta;
  return `${cta}: ${link}`;
}

function intro(tone: string, fallback = "Launch update") {
  if (tone === "Minimal") return fallback;
  if (tone === "Gen Z") return "New drop";
  if (tone === "Cinematic") return "The reveal is here";
  return toneIntro(tone as never) || fallback;
}

const launchRender: CaptionTemplate["render"] = (v, hashtags, tone, platform) =>
  [
    `${intro(tone, "Launch announcement")}\n\n${v.projectName} is live.`,
    maybeLine(v.tagline).trim(),
    v.audience ? `Built for ${v.audience}.` : "",
    features(v) ? `What is inside:\n${features(v)}` : "",
    v.customNote,
    linkLine(v.cta || "Open project", v.link),
    formatHashtags(hashtags, platform)
  ].filter(Boolean).join("\n\n");

const updateRender: CaptionTemplate["render"] = (v, hashtags, tone, platform) =>
  [
    `${v.projectName} update: ${v.updateSummary || "a new improvement is ready"}.`,
    features(v) ? `What changed:\n${features(v)}` : "",
    v.customNote,
    linkLine(v.cta || "See the update", v.link),
    formatHashtags(hashtags, platform)
  ].filter(Boolean).join("\n\n");

export const captionTemplates: CaptionTemplate[] = [
  {
    templateKey: "launch-announcement",
    captionType: "Launch Announcement",
    platform: "Instagram",
    title: "Classic Launch Announcement",
    description: "A polished public launch post with features, CTA, and hashtags.",
    category: "Launch",
    planRequired: "free",
    tags: ["launch", "classic", "instagram"],
    isFeatured: true,
    requiredFields: ["projectName", "tagline", "cta", "link"],
    optionalFields: ["audience", "featureOne", "featureTwo", "featureThree", "customNote"],
    maxRecommendedLength: platformLimits.Instagram,
    render: launchRender
  },
  {
    templateKey: "premium-product-launch",
    captionType: "Launch Announcement",
    platform: "LinkedIn",
    title: "Premium Product Launch",
    description: "A refined product-launch post for premium SaaS, apps, and websites.",
    category: "Launch",
    planRequired: "pro",
    tags: ["premium", "product", "launch"],
    isFeatured: true,
    requiredFields: ["projectName", "tagline", "cta", "link"],
    optionalFields: ["audience", "featureOne", "featureTwo", "featureThree", "customNote"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) =>
      [
        `${v.projectName} is now live.`,
        v.tagline,
        v.audience ? `Created for ${v.audience}, this launch focuses on clarity, trust, and a cleaner first experience.` : "",
        features(v) ? `Launch highlights:\n${features(v)}` : "",
        v.customNote,
        linkLine(v.cta || "Explore the launch", v.link),
        formatHashtags(hashtags.slice(0, 4), platform)
      ].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "founder-launch-note",
    captionType: "Launch Announcement",
    platform: "LinkedIn",
    title: "Founder Launch Note",
    description: "A founder-led launch note with context, why it matters, and CTA.",
    category: "Launch",
    planRequired: "pro",
    tags: ["founder", "linkedin", "story"],
    requiredFields: ["projectName", "headline"],
    optionalFields: ["tagline", "customNote", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) =>
      [
        v.headline || `I just launched ${v.projectName}.`,
        v.tagline,
        v.customNote || "This release is the first public step toward a more useful, polished product experience.",
        linkLine(v.cta || "Take a look", v.link),
        formatHashtags(hashtags.slice(0, 3), platform)
      ].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "minimal-launch-post",
    captionType: "Launch Announcement",
    platform: "Generic",
    title: "Minimal Launch Post",
    description: "Short, clean launch copy without noise.",
    category: "Launch",
    planRequired: "free",
    tags: ["minimal", "short"],
    requiredFields: ["projectName"],
    optionalFields: ["tagline", "cta", "link"],
    maxRecommendedLength: platformLimits.Generic,
    render: (v) => [`${v.projectName} is live.`, v.tagline, linkLine(v.cta || "Open project", v.link)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "gen-z-launch-drop",
    captionType: "Launch Announcement",
    platform: "Instagram",
    title: "Gen Z Launch Drop",
    description: "Casual launch drop copy that stays useful and not overdone.",
    category: "Launch",
    planRequired: "studio",
    tags: ["gen z", "drop", "social"],
    isNew: true,
    requiredFields: ["projectName", "tagline"],
    optionalFields: ["featureOne", "featureTwo", "cta", "link"],
    maxRecommendedLength: platformLimits.Instagram,
    render: (v, hashtags, tone, platform) =>
      [`${v.projectName} just dropped.`, v.tagline, features(v), linkLine(v.cta || "Check it out", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "cinematic-launch-reveal",
    captionType: "Launch Announcement",
    platform: "YouTube Description",
    title: "Cinematic Launch Reveal",
    description: "A dramatic launch reveal for video, trailers, or major announcements.",
    category: "Launch",
    planRequired: "studio",
    tags: ["cinematic", "reveal", "youtube"],
    isFeatured: true,
    requiredFields: ["projectName", "headline"],
    optionalFields: ["tagline", "featureOne", "featureTwo", "featureThree", "cta", "link"],
    maxRecommendedLength: platformLimits["YouTube Description"],
    render: (v, hashtags, tone, platform) =>
      [
        v.headline || `${v.projectName}: the launch reveal`,
        v.tagline,
        "Built, tested, refined, and prepared for launch day.",
        features(v) ? `Inside the release:\n${features(v)}` : "",
        linkLine(v.cta || "Watch and explore", v.link),
        formatHashtags(hashtags, platform)
      ].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "coming-soon",
    captionType: "Coming Soon",
    platform: "Instagram",
    title: "Coming Soon Teaser",
    description: "A calm teaser before the public launch.",
    category: "Pre-launch",
    planRequired: "free",
    tags: ["teaser", "coming soon"],
    requiredFields: ["projectName"],
    optionalFields: ["tagline", "launchDate", "cta", "link"],
    maxRecommendedLength: platformLimits.Instagram,
    render: (v, hashtags, tone, platform) =>
      [`${v.projectName} is coming soon.`, v.tagline, v.launchDate ? `Target launch: ${v.launchDate}` : "", "We are preparing the final launch details.", linkLine(v.cta || "Follow along", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "waitlist-open",
    captionType: "Waitlist Open",
    platform: "X/Twitter",
    title: "Waitlist Open",
    description: "Short waitlist announcement.",
    category: "Pre-launch",
    planRequired: "free",
    tags: ["waitlist", "twitter"],
    requiredFields: ["projectName", "link"],
    optionalFields: ["tagline", "cta"],
    maxRecommendedLength: platformLimits["X/Twitter"],
    render: (v, hashtags, tone, platform) => [`${v.projectName} waitlist is open.`, v.tagline, linkLine(v.cta || "Join here", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n")
  },
  {
    templateKey: "beta-launch",
    captionType: "Beta Launch",
    platform: "Generic",
    title: "Beta Access Invite",
    description: "Invite early users to test a beta release.",
    category: "Pre-launch",
    planRequired: "studio",
    tags: ["beta", "early access"],
    isNew: true,
    requiredFields: ["projectName", "cta", "link"],
    optionalFields: ["tagline", "audience", "customNote"],
    maxRecommendedLength: platformLimits.Generic,
    render: (v, hashtags, tone, platform) => [`${v.projectName} beta access is open.`, v.tagline, v.audience ? `If you are ${v.audience}, we would love your feedback.` : "Early feedback is welcome.", v.customNote, linkLine(v.cta || "Join the beta", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "launch-countdown",
    captionType: "Coming Soon",
    platform: "Instagram",
    title: "Launch Countdown",
    description: "Countdown-style pre-launch copy for final launch week.",
    category: "Pre-launch",
    planRequired: "studio",
    tags: ["countdown", "pre-launch"],
    requiredFields: ["projectName", "launchDate"],
    optionalFields: ["tagline", "cta", "link"],
    maxRecommendedLength: platformLimits.Instagram,
    render: (v, hashtags, tone, platform) => [`${v.projectName} launches ${v.launchDate || "soon"}.`, v.tagline, "Final checks are underway before the public release.", linkLine(v.cta || "Follow the launch", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "early-access-announcement",
    captionType: "Beta Launch",
    platform: "LinkedIn",
    title: "Early Access Announcement",
    description: "Professional early-access announcement for first users.",
    category: "Pre-launch",
    planRequired: "pro",
    tags: ["early access", "linkedin"],
    requiredFields: ["projectName"],
    optionalFields: ["tagline", "audience", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) => [`Early access for ${v.projectName} is open.`, v.tagline, v.audience ? `We are inviting ${v.audience} to test the first release.` : "We are inviting first users to test the release.", linkLine(v.cta || "Request access", v.link), formatHashtags(hashtags.slice(0, 3), platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "new-feature-update",
    captionType: "New Feature Update",
    platform: "LinkedIn",
    title: "New Feature Update",
    description: "Announce a product improvement or new capability.",
    category: "Updates",
    planRequired: "free",
    tags: ["feature", "update"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["featureOne", "featureTwo", "featureThree", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: updateRender
  },
  {
    templateKey: "bug-fix-update",
    captionType: "Bug Fix Update",
    platform: "Website Update",
    title: "Bug Fix Update",
    description: "Short changelog-style copy for fixes.",
    category: "Updates",
    planRequired: "free",
    tags: ["bug fix", "changelog"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["version", "customNote"],
    maxRecommendedLength: platformLimits["Website Update"],
    render: (v) => [`${v.projectName} fix${v.version ? ` ${v.version}` : ""}`, v.updateSummary || "We fixed issues reported by early users.", v.customNote || "This release improves stability and launch confidence."].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "improvement-update",
    captionType: "New Feature Update",
    platform: "Website Update",
    title: "Improvement Update",
    description: "Simple improvement note for product updates.",
    category: "Updates",
    planRequired: "free",
    tags: ["improvement", "update"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["featureOne", "featureTwo", "cta", "link"],
    maxRecommendedLength: platformLimits["Website Update"],
    render: updateRender
  },
  {
    templateKey: "major-version-release",
    captionType: "Major Version Release",
    platform: "LinkedIn",
    title: "Major Version Release",
    description: "A structured announcement for versioned releases.",
    category: "Updates",
    planRequired: "free",
    tags: ["version", "release"],
    requiredFields: ["projectName", "version", "updateSummary"],
    optionalFields: ["featureOne", "featureTwo", "featureThree", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) => [`${v.projectName} ${v.version || "new version"} is live.`, v.updateSummary, features(v) ? `Highlights:\n${features(v)}` : "", linkLine(v.cta || "Explore the release", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "maintenance-notice",
    captionType: "Maintenance Notice",
    platform: "Generic",
    title: "Maintenance Notice",
    description: "Clear maintenance communication.",
    category: "Updates",
    planRequired: "free",
    tags: ["maintenance", "notice"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["customNote", "link"],
    maxRecommendedLength: platformLimits.Generic,
    render: (v) => [`${v.projectName} maintenance notice`, v.updateSummary || "We are performing a planned maintenance update.", v.customNote || "Thank you for your patience while we keep the experience reliable.", v.link ? `Updates: ${v.link}` : ""].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "pricing-update",
    captionType: "Pricing Update",
    platform: "Email Short",
    title: "Pricing Update",
    description: "Short pricing or plan communication.",
    category: "Updates",
    planRequired: "pro",
    tags: ["pricing", "email"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["cta", "link", "customNote"],
    maxRecommendedLength: platformLimits["Email Short"],
    render: (v) => [`Subject: ${v.projectName} pricing update`, v.updateSummary || "We are updating pricing to better match the product experience.", v.customNote, linkLine(v.cta || "Review the details", v.link)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "product-milestone",
    captionType: "Product Milestone",
    platform: "LinkedIn",
    title: "Product Milestone",
    description: "Share a meaningful progress update.",
    category: "Updates",
    planRequired: "pro",
    tags: ["milestone", "linkedin"],
    requiredFields: ["projectName", "headline"],
    optionalFields: ["updateSummary", "customNote", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) => [v.headline || `${v.projectName} reached a new milestone.`, v.updateSummary, v.customNote, linkLine(v.cta || "Follow the journey", v.link), formatHashtags(hashtags, platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "instagram-launch-caption",
    captionType: "Launch Announcement",
    platform: "Instagram",
    title: "Instagram Launch Caption",
    description: "Line-broken social launch caption with hashtags.",
    category: "Platform",
    planRequired: "free",
    tags: ["instagram", "social"],
    requiredFields: ["projectName", "tagline"],
    optionalFields: ["featureOne", "featureTwo", "cta", "link"],
    maxRecommendedLength: platformLimits.Instagram,
    render: launchRender
  },
  {
    templateKey: "x-short-launch",
    captionType: "Launch Announcement",
    platform: "X/Twitter",
    title: "X/Twitter Short Launch",
    description: "Compact launch copy tuned for short posts.",
    category: "Platform",
    planRequired: "free",
    tags: ["twitter", "short"],
    requiredFields: ["projectName"],
    optionalFields: ["tagline", "cta", "link"],
    maxRecommendedLength: platformLimits["X/Twitter"],
    render: (v, hashtags, tone, platform) => [`${v.projectName} is live.`, v.tagline, linkLine(v.cta || "Open", v.link), formatHashtags(hashtags.slice(0, 2), platform)].filter(Boolean).join("\n")
  },
  {
    templateKey: "linkedin-founder-post",
    captionType: "Launch Announcement",
    platform: "LinkedIn",
    title: "LinkedIn Founder Post",
    description: "Founder-friendly LinkedIn launch post.",
    category: "Platform",
    planRequired: "pro",
    tags: ["linkedin", "founder"],
    requiredFields: ["projectName", "headline"],
    optionalFields: ["tagline", "customNote", "cta", "link"],
    maxRecommendedLength: platformLimits.LinkedIn,
    render: (v, hashtags, tone, platform) => [v.headline || `Launching ${v.projectName}`, v.tagline, v.customNote || "The goal is simple: make this release useful from day one.", linkLine(v.cta || "Explore it", v.link), formatHashtags(hashtags.slice(0, 3), platform)].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "youtube-description-launch",
    captionType: "Launch Announcement",
    platform: "YouTube Description",
    title: "YouTube Description Launch",
    description: "Longer video description with launch context and links.",
    category: "Platform",
    planRequired: "pro",
    tags: ["youtube", "description"],
    requiredFields: ["projectName", "tagline"],
    optionalFields: ["featureOne", "featureTwo", "featureThree", "cta", "link"],
    maxRecommendedLength: platformLimits["YouTube Description"],
    render: launchRender
  },
  {
    templateKey: "short-promo",
    captionType: "Short Promo",
    platform: "WhatsApp",
    title: "WhatsApp Share Message",
    description: "Compact shareable caption.",
    category: "Platform",
    planRequired: "free",
    tags: ["whatsapp", "share"],
    requiredFields: ["projectName", "cta"],
    optionalFields: ["tagline", "link"],
    maxRecommendedLength: platformLimits.WhatsApp,
    render: (v) => [`${v.projectName}: ${v.tagline || "new launch update"}`, linkLine(v.cta || "Open now", v.link)].filter(Boolean).join("\n")
  },
  {
    templateKey: "website-update",
    captionType: "Website Update",
    platform: "Website Update",
    title: "Website Update Note",
    description: "Clean product-page update copy.",
    category: "Platform",
    planRequired: "studio",
    tags: ["website", "update"],
    requiredFields: ["projectName", "updateSummary"],
    optionalFields: ["featureOne", "featureTwo", "featureThree"],
    maxRecommendedLength: platformLimits["Website Update"],
    render: (v) => [v.headline || `${v.projectName} update`, v.updateSummary, features(v) ? `Highlights:\n${features(v)}` : ""].filter(Boolean).join("\n\n")
  },
  {
    templateKey: "email-short",
    captionType: "Email Short",
    platform: "Email Short",
    title: "Email Short Announcement",
    description: "Subject and concise launch body.",
    category: "Platform",
    planRequired: "studio",
    tags: ["email", "announcement"],
    requiredFields: ["projectName", "headline"],
    optionalFields: ["tagline", "cta", "link"],
    maxRecommendedLength: platformLimits["Email Short"],
    render: (v) => [`Subject: ${v.headline || `${v.projectName} is live`}`, v.tagline || `${v.projectName} is ready for you to explore.`, linkLine(v.cta || "Open project", v.link)].filter(Boolean).join("\n\n")
  }
];

export function getCaptionTemplateByKey(templateKey: string) {
  return captionTemplates.find((template) => template.templateKey === templateKey) || null;
}

export function getTemplateFor(type: string, platform: string, templateKey?: string) {
  return (
    (templateKey ? getCaptionTemplateByKey(templateKey) : null) ||
    captionTemplates.find((template) => template.captionType === type && template.platform === platform) ||
    captionTemplates.find((template) => template.captionType === type) ||
    captionTemplates[0]
  );
}
