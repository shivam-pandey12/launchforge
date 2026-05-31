import {
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileBarChart2,
  FileText,
  Globe2,
  HeartPulse,
  Layers3,
  Megaphone,
  Palette,
  RadioTower,
  ShieldCheck,
  Sparkles,
  Wand2
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Feature = {
  title: string;
  description: string;
  eyebrow: string;
  status: "Available" | "New" | "Coming soon" | "Later";
  icon: LucideIcon;
};

export const problemCards = [
  "Missing legal pages",
  "Weak social post",
  "No launch checklist",
  "No update page",
  "No launch assets",
  "Messy last-minute launch"
];

export const features: Feature[] = [
  {
    title: "Launch Health",
    eyebrow: "Unified score",
    status: "New",
    icon: HeartPulse,
    description:
      "Combine Radar, Auto Audit, Brand Vault, captions, Launch Studio, Dispatch, and profile completeness into one private launch health score."
  },
  {
    title: "Launch Radar",
    eyebrow: "Checklist engine",
    status: "Available",
    icon: ClipboardCheck,
    description:
      "Generate project-specific launch checklists for SaaS products, websites, games, tools, blogs, portfolios, apps, and local businesses."
  },
  {
    title: "Readiness Score",
    eyebrow: "Preparedness view",
    status: "Available",
    icon: BarChart3,
    description:
      "Track launch readiness using completed tasks, required items, category progress, and weighted checklist points."
  },
  {
    title: "Rule-Based Reports",
    eyebrow: "Launch intelligence",
    status: "New",
    icon: FileBarChart2,
    description:
      "Get a structured readiness report with risk level, confidence label, strongest categories, weakest categories, and next best actions."
  },
  {
    title: "Auto Website Audit",
    eyebrow: "Public site signals",
    status: "New",
    icon: Globe2,
    description:
      "Run bounded no-AI checks for HTTPS, metadata, mobile viewport, social previews, sitemap, robots, legal pages, and limited internal links."
  },
  {
    title: "Launch Studio",
    eyebrow: "Asset workspace",
    status: "New",
    icon: Palette,
    description:
      "Create, save, duplicate, and export template-based launch posters, update cards, thumbnails, and social graphics as PNG files."
  },
  {
    title: "Caption Studio",
    eyebrow: "Template-based copy",
    status: "New",
    icon: FileText,
    description:
      "Generate, edit, save, copy, duplicate, and archive platform-specific launch captions from project and Brand Vault data without AI."
  },
  {
    title: "Dispatch Pages",
    eyebrow: "Public updates",
    status: "New",
    icon: RadioTower,
    description:
      "Publish clean public launch pages and update timelines backed by public-safe Dispatch mirror documents."
  },
  {
    title: "Brand Vault",
    eyebrow: "Creative memory",
    status: "Available",
    icon: Sparkles,
    description:
      "Save logo, colors, taglines, CTAs, tone, screenshots, and social links for consistent launch assets."
  },
  {
    title: "Billing",
    eyebrow: "Monthly plans",
    status: "New",
    icon: CreditCard,
    description:
      "Upgrade through Razorpay-backed monthly plans with Free, Pro, and Studio limits across projects, audits, exports, templates, and public pages."
  },
  {
    title: "AI Assistant",
    eyebrow: "Optional future",
    status: "Later",
    icon: Bot,
    description:
      "AI is not part of the current product. LaunchForge works today with manual tracking and rule-based recommendations."
  }
];

export const howItWorks = [
  "Create a launch project",
  "Generate Launch Radar",
  "Run Auto Website Audit",
  "Review Launch Health",
  "Complete checklist and clear blockers",
  "Publish updates with Dispatch"
];

export const templatePacks = [
  { title: "Ivory Launch", tone: "Warm editorial", accent: "#d9b45f" },
  { title: "Midnight Gold", tone: "Dark premium", accent: "#15130f" },
  { title: "Glass Startup", tone: "Clean studio", accent: "#dbe7df" },
  { title: "Game Launch", tone: "Bold reveal", accent: "#774936" },
  { title: "Founder Minimal", tone: "Sharp calm", accent: "#eee5d2" },
  { title: "Update Dispatch", tone: "Release notes", accent: "#9b7130" }
];

export const pricingTiers = [
  {
    name: "Free",
    price: "₹0",
    description: "For testing your first launch workflow.",
    features: [
      "2 projects",
      "1 public Dispatch page",
      "5 saved captions",
      "3 Launch Studio designs",
      "3 PNG exports/month",
      "3 website audits/month",
      "Solo workspace",
      "Basic templates"
    ],
    cta: "Start free",
    highlighted: false
  },
  {
    name: "Pro",
    price: "₹99",
    description: "For builders who launch more than once.",
    features: [
      "10 projects",
      "5 public Dispatch pages",
      "100 saved captions",
      "50 Launch Studio designs",
      "50 PNG exports/month",
      "50 website audits/month",
      "3 workspace members",
      "5 client review links",
      "Premium templates",
      "Remove LaunchForge branding"
    ],
    cta: "Upgrade to Pro",
    highlighted: true
  },
  {
    name: "Studio",
    price: "₹299",
    description: "For teams, studios, and client launches.",
    features: [
      "50 projects",
      "25 public Dispatch pages",
      "Unlimited saved captions",
      "300 Launch Studio designs",
      "250 PNG exports/month",
      "200 website audits/month",
      "15 workspace members",
      "50 client review links",
      "All template packs"
    ],
    cta: "Upgrade to Studio",
    highlighted: false
  }
];

export const faqs = [
  {
    question: "Is LaunchForge AI-based?",
    answer:
      "Not initially. The first version focuses on structured checklists, templates, launch workflows, and polished design. AI can be added later as an optional upgrade."
  },
  {
    question: "Who is LaunchForge for?",
    answer:
      "It is for indie builders, creators, students, small startups, website owners, and teams who want a calmer launch process."
  },
  {
    question: "Can I use it for games or websites?",
    answer:
      "Yes. Launch Radar includes project-type checklist templates for SaaS products, games, websites, tools, blogs, portfolios, apps, local businesses, and other projects."
  },
  {
    question: "Can I create launch posters?",
    answer:
      "Yes. Launch Studio creates template-based posters, update cards, thumbnails, and social graphics with PNG export. It does not use AI image generation."
  },
  {
    question: "Does the website audit use AI or browser automation?",
    answer:
      "No. Auto Website Audit uses bounded server-side public HTML checks only. It does not run AI, execute JavaScript, or complete manual checklist items for you."
  },
  {
    question: "Will it support public update pages?",
    answer:
      "Yes. Dispatch pages can publish clean public launch pages and update timelines for launch announcements, improvements, and release notes."
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. Free is available with starter limits. Pro and Studio upgrades are handled through server-verified Razorpay checkout."
  }
];

export const dashboardStats = [
  { label: "Launch readiness", value: "0%", icon: CheckCircle2 },
  { label: "Active projects", value: "0", icon: Layers3 },
  { label: "Poster exports", value: "0", icon: Palette },
  { label: "Pending tasks", value: "0", icon: ClipboardCheck }
];

export const dashboardPreviews = [
  {
    title: "Launch Health",
    description: "Combine checklist, audit, brand, captions, visuals, Dispatch, and profile completeness into one private project health score.",
    icon: HeartPulse
  },
  {
    title: "Launch Radar",
    description: "Generate project-specific checklists, complete manual launch tasks, and track critical blockers.",
    icon: ClipboardCheck
  },
  {
    title: "Readiness Reports",
    description: "Turn checklist progress into risk levels, confidence labels, category scores, and next best actions.",
    icon: FileBarChart2
  },
  {
    title: "Auto Website Audit",
    description: "Check public website launch signals like metadata, HTTPS, viewport, sitemap, robots, and limited internal links.",
    icon: Globe2
  },
  {
    title: "Critical blockers",
    description: "See launch-stopping items before public promotion, then clear them in Launch Radar.",
    icon: ShieldCheck
  },
  {
    title: "Launch Studio",
    description: "Create template-based launch posters, social cards, thumbnails, update graphics, and PNG exports.",
    icon: Palette
  },
  {
    title: "Caption Studio",
    description: "Generate deterministic launch/update captions, save drafts, copy posts, and reuse Brand Vault tone and hashtags.",
    icon: FileText
  },
  {
    title: "Brand Vault",
    description: "Save per-project logos, colors, tone, CTAs, hashtags, screenshots, and launch links.",
    icon: Sparkles
  },
  {
    title: "Dispatch Pages",
    description: "Publish public launch pages and update timelines from owner-controlled project data.",
    icon: RadioTower
  }
];

export const checklistCategories = [
  { title: "SEO", score: 68, icon: Globe2 },
  { title: "Legal", score: 24, icon: ShieldCheck },
  { title: "Mobile", score: 81, icon: CheckCircle2 },
  { title: "Analytics", score: 42, icon: BarChart3 },
  { title: "Social", score: 55, icon: Megaphone },
  { title: "Launch Day", score: 36, icon: Wand2 }
];

export const studioFormats = [
  "Instagram Square",
  "Story",
  "YouTube Thumbnail",
  "LinkedIn Banner",
  "Update Card"
];

export const captionCategories = [
  "Launch Announcement",
  "Beta Launch",
  "New Feature Update",
  "Bug Fix",
  "Coming Soon",
  "Version Release"
];

export const dispatchTimeline = [
  "Launch",
  "Improvement",
  "Bug Fix",
  "Coming Soon"
];
