import type { Entitlements, FeatureKey, PlanId, BillingPlan } from "./types";
import type { UserProfile } from "@/types/user";

export const PLAN_CONFIG: Record<PlanId, BillingPlan> = {
  free: {
    id: "free",
    name: "Free",
    priceLabel: "₹0/month",
    amountPaise: 0,
    currency: "INR",
    description: "For testing your first launch workflow.",
    entitlements: {
      maxProjects: 2,
      maxPublicPages: 1,
      maxCaptions: 5,
      maxLaunchDesigns: 3,
      monthlyPngExports: 3,
      monthlyAudits: 3,
      maxWorkspaceMembers: 1,
      maxClientReviewLinks: 0,
      teamModeEnabled: false,
      clientApprovalsEnabled: false,
      premiumTemplates: false,
      removeBranding: false,
      advancedReports: false,
      advancedLaunchHealth: false
    },
    features: [
      "2 projects",
      "1 public Dispatch page",
      "5 saved captions total",
      "3 saved Launch Studio designs",
      "3 PNG exports/month",
      "3 website audits/month",
      "Solo workspace only",
      "Basic template library",
      "Basic Launch Radar and Health",
      "LaunchForge branding on public pages"
    ]
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceLabel: "₹99/month",
    amountPaise: 9900,
    currency: "INR",
    description: "For builders who launch more than once.",
    highlighted: true,
    entitlements: {
      maxProjects: 10,
      maxPublicPages: 5,
      maxCaptions: 100,
      maxLaunchDesigns: 50,
      monthlyPngExports: 50,
      monthlyAudits: 50,
      maxWorkspaceMembers: 3,
      maxClientReviewLinks: 5,
      teamModeEnabled: true,
      clientApprovalsEnabled: true,
      premiumTemplates: true,
      removeBranding: true,
      advancedReports: true,
      advancedLaunchHealth: true
    },
    features: [
      "10 projects",
      "5 public Dispatch pages",
      "100 saved captions total",
      "50 saved Launch Studio designs",
      "50 PNG exports/month",
      "50 website audits/month",
      "3 workspace members",
      "5 active client review links",
      "Premium template packs",
      "Remove LaunchForge branding"
    ]
  },
  studio: {
    id: "studio",
    name: "Studio",
    priceLabel: "₹299/month",
    amountPaise: 29900,
    currency: "INR",
    description: "For teams, studios, and client launches.",
    entitlements: {
      maxProjects: 50,
      maxPublicPages: 25,
      maxCaptions: -1,
      maxLaunchDesigns: 300,
      monthlyPngExports: 250,
      monthlyAudits: 200,
      maxWorkspaceMembers: 15,
      maxClientReviewLinks: 50,
      teamModeEnabled: true,
      clientApprovalsEnabled: true,
      premiumTemplates: true,
      removeBranding: true,
      advancedReports: true,
      advancedLaunchHealth: true
    },
    features: [
      "50 projects",
      "25 public Dispatch pages",
      "Unlimited saved captions within fair use",
      "300 saved Launch Studio designs",
      "250 PNG exports/month",
      "200 website audits/month",
      "15 workspace members",
      "50 active client review links",
      "All template packs",
      "Client-ready reports"
    ]
  }
};

export const premiumLaunchTemplateKeys = [
  "midnight-gold",
  "glass-startup",
  "game-launch",
  "feature-drop",
  "bold-update-card",
  "social-proof-launch",
  "premium-saas-release",
  "editorial-product-drop",
  "cinematic-reveal",
  "founder-letter-card",
  "youtube-launch-cover",
  "milestone-proof-card"
];

export function isPremiumLaunchTemplate(templateKey: string) {
  return premiumLaunchTemplateKeys.includes(templateKey);
}

export function getPlanConfig(plan: PlanId = "free") {
  return PLAN_CONFIG[plan] || PLAN_CONFIG.free;
}

export function isUnlimited(limit: number) {
  return limit < 0;
}

export function getDefaultEntitlements(plan: PlanId = "free"): Entitlements {
  return { ...getPlanConfig(plan).entitlements };
}

export function isPlanExpired(profile: Pick<UserProfile, "planExpiresAt" | "planStatus"> | null | undefined) {
  if (!profile?.planExpiresAt) return false;
  if (profile.planStatus !== "active") return false;
  return profile.planExpiresAt.toDate().getTime() < Date.now();
}

export function getEffectivePlan(profile: Pick<UserProfile, "plan" | "planStatus" | "planExpiresAt"> | null | undefined): PlanId {
  if (!profile || profile.plan === "free") return "free";
  if (profile.planStatus !== "active") return "free";
  return isPlanExpired(profile) ? "free" : profile.plan;
}

export function getEffectiveEntitlements(profile: UserProfile | null | undefined): Entitlements {
  return getDefaultEntitlements(getEffectivePlan(profile));
}

export function formatLimit(limit: number) {
  return isUnlimited(limit) ? "Unlimited" : String(limit);
}

export function getUpgradeMessage(featureKey: FeatureKey) {
  const messages: Record<FeatureKey, string> = {
    create_project: "Upgrade to create more launch projects.",
    enable_public_page: "Upgrade to publish more Dispatch pages.",
    save_caption: "Upgrade to save more launch captions.",
    save_launch_design: "Upgrade to save more Launch Studio designs.",
    export_png: "Upgrade to export more PNG launch assets this month.",
    run_audit: "Upgrade to run more website audits this month.",
    invite_team_member: "Upgrade to invite teammates and clients.",
    create_review_link: "Upgrade to create client review links.",
    client_approval: "Upgrade to unlock client approval workflows.",
    use_premium_template: "Upgrade to use premium Launch Studio templates.",
    remove_branding: "Upgrade to remove LaunchForge branding from public pages.",
    advanced_reports: "Upgrade to unlock advanced report controls.",
    advanced_health: "Upgrade to unlock advanced Launch Health features."
  };

  return messages[featureKey];
}

export function canUseFeature({
  featureKey,
  used,
  profile
}: {
  featureKey: FeatureKey;
  used?: number;
  profile: UserProfile | null | undefined;
}) {
  const entitlements = getEffectiveEntitlements(profile);

  if (featureKey === "use_premium_template") return entitlements.premiumTemplates;
  if (featureKey === "remove_branding") return entitlements.removeBranding;
  if (featureKey === "advanced_reports") return entitlements.advancedReports;
  if (featureKey === "advanced_health") return entitlements.advancedLaunchHealth;

  const limitByFeature: Partial<Record<FeatureKey, number>> = {
    create_project: entitlements.maxProjects,
    enable_public_page: entitlements.maxPublicPages,
    save_caption: entitlements.maxCaptions,
    save_launch_design: entitlements.maxLaunchDesigns,
    export_png: entitlements.monthlyPngExports,
    run_audit: entitlements.monthlyAudits,
    invite_team_member: entitlements.maxWorkspaceMembers,
    create_review_link: entitlements.maxClientReviewLinks
  };
  if (featureKey === "client_approval") return entitlements.clientApprovalsEnabled;
  const limit = limitByFeature[featureKey] ?? Number.POSITIVE_INFINITY;
  return isUnlimited(limit) || (used ?? 0) < limit;
}
