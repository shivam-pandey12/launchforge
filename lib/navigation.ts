import {
  BarChart3,
  Blocks,
  ClipboardCheck,
  FileText,
  Globe2,
  HelpCircle,
  HeartPulse,
  LayoutDashboard,
  LayoutTemplate,
  Megaphone,
  Palette,
  RadioTower,
  ReceiptText,
  Settings,
  Sparkles,
  Users
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { routes } from "./constants";

export type NavItem = {
  label: string;
  href: string;
  icon?: LucideIcon;
};

export const marketingNav: NavItem[] = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Demo", href: routes.demo },
  { label: "Pricing", href: routes.pricing },
  { label: "Help", href: routes.help },
  { label: "Contact", href: routes.contact }
];

export const dashboardNav: NavItem[] = [
  { label: "Overview", href: routes.dashboard, icon: LayoutDashboard },
  { label: "Projects", href: routes.projects, icon: Blocks },
  { label: "Launch Health", href: routes.launchHealth, icon: HeartPulse },
  { label: "Team", href: routes.team, icon: Users },
  { label: "Launch Radar", href: routes.launchRadar, icon: ClipboardCheck },
  { label: "Launch Studio", href: routes.launchStudio, icon: Palette },
  { label: "Templates", href: routes.templates, icon: LayoutTemplate },
  { label: "Captions", href: routes.captions, icon: FileText },
  { label: "Dispatch", href: routes.dispatch, icon: RadioTower },
  { label: "Analytics", href: routes.analytics, icon: BarChart3 },
  { label: "Audits", href: routes.audits, icon: Globe2 },
  { label: "Reports", href: routes.reports, icon: BarChart3 },
  { label: "Brand Vault", href: routes.brandVault, icon: Sparkles },
  { label: "Billing", href: routes.billing, icon: ReceiptText },
  { label: "Settings", href: routes.settings, icon: Settings }
];

export const dashboardTitles: Record<string, string> = {
  [routes.dashboard]: "Overview",
  [routes.onboarding]: "Onboarding",
  [routes.projects]: "Projects",
  [routes.newProject]: "New Project",
  [routes.launchHealth]: "Launch Health",
  [routes.team]: "Team",
  [routes.workspaces]: "Workspaces",
  [routes.launchRadar]: "Launch Radar",
  [routes.launchStudio]: "Launch Studio",
  [routes.templates]: "Templates",
  [routes.captions]: "Captions",
  [routes.dispatch]: "Dispatch",
  [routes.analytics]: "Analytics",
  [routes.audits]: "Website Audits",
  [routes.reports]: "Reports",
  [routes.brandVault]: "Brand Vault",
  [routes.billing]: "Billing",
  [routes.settings]: "Settings"
};

export const footerLinks = [
  { label: "Pricing", href: routes.pricing },
  { label: "Help", href: routes.help },
  { label: "Demo", href: routes.demo },
  { label: "Contact", href: routes.contact },
  { label: "Privacy", href: routes.privacy },
  { label: "Terms", href: routes.terms },
  { label: "Refund", href: routes.refund }
];

export const topbarActions = [
  { label: "Create project", href: routes.newProject, icon: Megaphone }
];

export const dashboardUtilityLinks: NavItem[] = [
  { label: "Help", href: routes.help, icon: HelpCircle },
  { label: "Onboarding", href: routes.onboarding, icon: ClipboardCheck }
];
