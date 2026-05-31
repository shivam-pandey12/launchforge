import { routes } from "@/lib/constants";

export type HelpArticle = {
  slug: string;
  title: string;
  summary: string;
  whatItDoes: string;
  whenToUse: string;
  steps: string[];
  mistakes: string[];
  limitations: string[];
  related: Array<{ label: string; href: string }>;
};

export const helpArticles: HelpArticle[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: "A first-run path from project setup to Launch Health.",
    whatItDoes: "Guides you through the core beta workflow: project, Launch Radar, Brand Vault, captions, Launch Studio, Dispatch, Auto Audit, and Launch Health.",
    whenToUse: "Use this when you are opening LaunchForge for the first time or want to reset your mental map of the product.",
    steps: ["Create or demo a project.", "Generate Launch Radar.", "Fill basic brand details.", "Create one caption and one design.", "Run a safe audit if a public URL exists.", "Review Launch Health."],
    mistakes: ["Treating Auto Audit as a full SEO or security audit.", "Publishing Dispatch before reviewing public copy.", "Skipping Brand Vault and then wondering why captions/designs feel generic."],
    limitations: ["Beta onboarding is guidance, not a guarantee of launch success.", "Some steps require project data before they can complete."],
    related: [{ label: "Open onboarding", href: routes.onboarding }, { label: "View demo", href: routes.demo }]
  },
  {
    slug: "projects",
    title: "Projects",
    summary: "The private container for every launch workflow.",
    whatItDoes: "Stores project basics, status, profile completeness, linked module data, and owner/workspace access.",
    whenToUse: "Create one project per launch, update, website, product, game, or client release.",
    steps: ["Add name, type, tagline, description, audience, and optional URL.", "Open the project overview.", "Move through module cards as your launch matures."],
    mistakes: ["Using one project for unrelated launches.", "Leaving the website URL blank before running Auto Audit."],
    limitations: ["Archived projects are soft-archived; they are not hard-deleted by default."],
    related: [{ label: "Projects", href: routes.projects }]
  },
  {
    slug: "launch-radar",
    title: "Launch Radar",
    summary: "Manual checklist readiness for launch preparation.",
    whatItDoes: "Generates project-type checklist items, tracks completion, required tasks, category progress, and critical blockers.",
    whenToUse: "Use it before announcing publicly to reveal missing launch basics.",
    steps: ["Generate a checklist.", "Filter by critical or required items.", "Complete tasks manually when you have actually done them."],
    mistakes: ["Assuming Launch Radar scans your website.", "Completing tasks before verifying them yourself."],
    limitations: ["Launch Radar is manual and does not auto-complete tasks from Auto Audit."],
    related: [{ label: "Launch Radar", href: routes.launchRadar }, { label: "Reports", href: routes.reports }]
  },
  {
    slug: "launch-health",
    title: "Launch Health",
    summary: "One private score across LaunchForge modules.",
    whatItDoes: "Combines Radar, Auto Audit, Brand Vault, Captions, Launch Studio, Dispatch, and project profile completeness.",
    whenToUse: "Use it as the main private guide for what to improve next.",
    steps: ["Open Launch Health.", "Review weakest modules.", "Follow the next best action.", "Return after module changes."],
    mistakes: ["Treating health as a guarantee of success.", "Ignoring manual critical blockers because another score is high."],
    limitations: ["Health is guidance only and remains private to your dashboard."],
    related: [{ label: "Launch Health", href: routes.launchHealth }]
  },
  {
    slug: "audits",
    title: "Auto Website Audits",
    summary: "Bounded public website signal checks.",
    whatItDoes: "Checks basic public HTML signals such as HTTPS, title, metadata, viewport, social tags, robots, sitemap, legal/contact pages, image alt coverage, and limited internal links.",
    whenToUse: "Use it when your public website is reachable and you want launch-signal feedback.",
    steps: ["Add a public website URL.", "Run audit.", "Review evidence and recommendations.", "Fix the website manually."],
    mistakes: ["Using localhost or private URLs.", "Treating it as security, legal, or professional SEO advice."],
    limitations: ["No JavaScript execution, login scanning, payment testing, security probing, or full crawl."],
    related: [{ label: "Website Audits", href: routes.audits }]
  },
  {
    slug: "brand-vault",
    title: "Brand Vault",
    summary: "Reusable brand identity for each project.",
    whatItDoes: "Stores logo URL, colors, tone, CTA, hashtags, social links, tagline variants, assets, and brand notes.",
    whenToUse: "Fill it before generating captions, Launch Studio designs, or Dispatch public settings.",
    steps: ["Add colors and tone.", "Add CTA and hashtags.", "Add tagline variants and social website link.", "Save profile."],
    mistakes: ["Using image URLs that block browser export.", "Skipping hashtags and then expecting captions to include them."],
    limitations: ["Phase 18 uses manual URLs, not uploads."],
    related: [{ label: "Brand Vault", href: routes.brandVault }]
  },
  {
    slug: "captions",
    title: "Caption Studio",
    summary: "No-AI deterministic launch copy templates.",
    whatItDoes: "Generates editable captions from templates, project data, Brand Vault values, platform rules, and hashtags.",
    whenToUse: "Use it when you need launch posts, updates, LinkedIn copy, WhatsApp notes, or email snippets.",
    steps: ["Select a template.", "Adjust fields.", "Regenerate.", "Edit final copy.", "Save or copy."],
    mistakes: ["Editing setup fields without regenerating.", "Using locked premium templates without an eligible plan."],
    limitations: ["It is a template engine, not AI writing."],
    related: [{ label: "Captions", href: routes.captions }, { label: "Templates", href: routes.templates }]
  },
  {
    slug: "launch-studio",
    title: "Launch Studio",
    summary: "Template-based visual launch cards and PNG export.",
    whatItDoes: "Creates saved launch designs from project, Brand Vault, and caption data with fixed or custom canvas sizes.",
    whenToUse: "Use it for launch posters, update cards, thumbnails, and social graphics.",
    steps: ["Choose format.", "Choose template.", "Edit content and colors.", "Save.", "Export PNG."],
    mistakes: ["Expecting external images to export when the image host blocks CORS.", "Using too much copy for a poster-sized canvas."],
    limitations: ["No AI image generation and no Firebase Storage upload in this phase."],
    related: [{ label: "Launch Studio", href: routes.launchStudio }]
  },
  {
    slug: "dispatch",
    title: "Dispatch",
    summary: "Public-safe launch pages and update timelines.",
    whatItDoes: "Lets owners save private settings/posts and publish only selected mirror data to public launch pages.",
    whenToUse: "Use it when you want a simple public launch page or changelog timeline.",
    steps: ["Save public settings.", "Draft posts.", "Publish selected posts.", "Repair mirror if needed.", "Share public link."],
    mistakes: ["Assuming drafts are public.", "Forgetting SEO title, description, or public CTA."],
    limitations: ["No comments, likes, custom domains, or public Launch Health exposure."],
    related: [{ label: "Dispatch", href: routes.dispatch }]
  },
  {
    slug: "templates",
    title: "Template Library",
    summary: "Central gallery for captions, Launch Studio, and Dispatch styles.",
    whatItDoes: "Shows templates by module, plan lock, category, format, tags, and recommended uses.",
    whenToUse: "Use it to start from a template, then continue in the matching module.",
    steps: ["Search or filter.", "Preview a template.", "Choose a project.", "Open the matching module."],
    mistakes: ["Expecting locked templates to save/export on Free.", "Thinking a template selection auto-saves content."],
    limitations: ["Locked templates can preview but require the correct plan for generation/save/export."],
    related: [{ label: "Templates", href: routes.templates }, { label: "Pricing", href: routes.pricing }]
  },
  {
    slug: "billing",
    title: "Billing",
    summary: "Free, Pro, and Studio limits through Razorpay-backed monthly payments.",
    whatItDoes: "Shows plan status, usage meters, limits, payment history, and upgrade actions.",
    whenToUse: "Use it when you hit project, caption, design, export, audit, public page, template, team, or review-link limits.",
    steps: ["Open Billing.", "Review current plan and usage.", "Upgrade through Razorpay if needed."],
    mistakes: ["Assuming expired plans delete saved work.", "Trying to unlock plans from client-only payment success."],
    limitations: ["Saved data remains, but new usage can be blocked after downgrade or expiry."],
    related: [{ label: "Billing", href: routes.billing }, { label: "Pricing", href: routes.pricing }]
  },
  {
    slug: "team-client-mode",
    title: "Team and Client Mode",
    summary: "Workspace invites, review links, comments, and approvals.",
    whatItDoes: "Supports team members and selected client review links without exposing full private projects.",
    whenToUse: "Use it for small teams, collaborators, clients, and approval workflows.",
    steps: ["Ensure default workspace.", "Invite team members.", "Create selected review links.", "Collect comments or approvals."],
    mistakes: ["Treating review links as full dashboard access.", "Adding clients as workspace members when a review link is enough."],
    limitations: ["No email provider is included; invitations are manual copy links."],
    related: [{ label: "Team", href: routes.team }]
  },
  {
    slug: "faq",
    title: "FAQ",
    summary: "Straight answers for the beta product.",
    whatItDoes: "Clarifies what is live, what is manual, and what is intentionally not included.",
    whenToUse: "Use it when you are unsure whether a module is AI, automated, public, or paid.",
    steps: ["Read the answer.", "Open the linked module.", "Send beta feedback if something is unclear."],
    mistakes: ["Assuming beta means unfinished placeholder; many modules are usable but still being hardened.", "Assuming LaunchForge guarantees outcomes."],
    limitations: ["The FAQ is product guidance, not legal, security, or financial advice."],
    related: [{ label: "Contact", href: routes.contact }]
  }
];

export function getHelpArticle(slug: string) {
  return helpArticles.find((article) => article.slug === slug);
}
