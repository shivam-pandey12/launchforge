export const brand = {
  name: "LaunchForge",
  parent: "MH Horizon",
  version: "Beta v0.1",
  tagline: "Prepare your launch before the world sees it.",
  description:
    "A premium launch toolkit for indie builders, creators, students, startups, website owners, and small teams."
};

export const routes = {
  home: "/",
  pricing: "/pricing",
  contact: "/contact",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  help: "/help",
  demo: "/demo/launchforge",
  dashboard: "/dashboard",
  onboarding: "/dashboard/onboarding",
  projects: "/dashboard/projects",
  newProject: "/dashboard/projects/new",
  launchHealth: "/dashboard/launch-health",
  team: "/dashboard/team",
  workspaces: "/dashboard/workspaces",
  launchRadar: "/dashboard/launch-radar",
  launchStudio: "/dashboard/launch-studio",
  templates: "/dashboard/templates",
  captions: "/dashboard/captions",
  dispatch: "/dashboard/dispatch",
  analytics: "/dashboard/analytics",
  audits: "/dashboard/audits",
  reports: "/dashboard/reports",
  brandVault: "/dashboard/brand-vault",
  billing: "/dashboard/billing",
  settings: "/dashboard/settings",
  privacy: "/legal/privacy",
  terms: "/legal/terms",
  refund: "/legal/refund"
} as const;

export const projectTypes = [
  "SaaS",
  "Website",
  "Game",
  "Tool",
  "Blog",
  "Portfolio",
  "App",
  "Local Business",
  "Other"
] as const;

export const projectStatuses = [
  "Idea",
  "Building",
  "Pre-launch",
  "Launched",
  "Updating",
  "Archived"
] as const;

export const activeProjectStatuses = [
  "Idea",
  "Building",
  "Pre-launch",
  "Launched",
  "Updating"
] as const;
