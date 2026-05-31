import {
  BarChart3,
  ClipboardCheck,
  FileText,
  Globe2,
  HeartPulse,
  ImageIcon,
  Layers3,
  Palette,
  RadioTower,
  Sparkles,
  Wand2
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PreferredUseCase } from "@/types/user";

export const preferredUseCases: PreferredUseCase[] = [
  "SaaS/Product Launch",
  "Website Launch",
  "Game Launch",
  "Tool Launch",
  "Portfolio Launch",
  "Client/Agency Launch",
  "Other"
];

export type OnboardingStep = {
  title: string;
  description: string;
  cta: string;
  icon: LucideIcon;
};

export const onboardingSteps: OnboardingStep[] = [
  {
    title: "Welcome to LaunchForge Beta",
    description: "Prepare, package, publish, and track a launch from one premium dashboard.",
    cta: "Choose use case",
    icon: Sparkles
  },
  {
    title: "Choose your launch use case",
    description: "Tell LaunchForge what kind of launch you are preparing so the first-run guidance feels relevant.",
    cta: "Save use case",
    icon: Wand2
  },
  {
    title: "Create a first project or demo",
    description: "Start with your own project, or create a safe demo project that seeds sample LaunchForge data.",
    cta: "Create demo project",
    icon: Layers3
  },
  {
    title: "Set project basics",
    description: "Add the project name, type, tagline, audience, status, and website URL if one exists.",
    cta: "Open projects",
    icon: ClipboardCheck
  },
  {
    title: "Generate Launch Radar",
    description: "Use manual checklist progress to reveal launch blockers. It does not auto-complete tasks.",
    cta: "Open Launch Radar",
    icon: BarChart3
  },
  {
    title: "Add Brand Vault basics",
    description: "Save tone, colors, CTA, tagline, hashtags, logo URL, and social links for reusable launch assets.",
    cta: "Open Brand Vault",
    icon: Palette
  },
  {
    title: "Run Auto Website Audit",
    description: "If a public website URL exists, run bounded public HTML checks for basic launch signals.",
    cta: "Open Audits",
    icon: Globe2
  },
  {
    title: "Create a first caption",
    description: "Generate deterministic template copy, edit it, and save it for reuse.",
    cta: "Open Captions",
    icon: FileText
  },
  {
    title: "Create a first design",
    description: "Use Launch Studio templates to save or export a launch card. External image export may depend on CORS.",
    cta: "Open Launch Studio",
    icon: ImageIcon
  },
  {
    title: "Prepare Dispatch",
    description: "Create public-safe update drafts. Only published mirror data appears on public launch pages.",
    cta: "Open Dispatch",
    icon: RadioTower
  },
  {
    title: "View Launch Health",
    description: "Review the private combined score across Radar, Audit, Brand Vault, Captions, Studio, Dispatch, and profile completeness.",
    cta: "Open Launch Health",
    icon: HeartPulse
  }
];
