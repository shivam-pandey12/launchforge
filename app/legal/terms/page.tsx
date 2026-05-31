import type { Metadata } from "next";
import { LegalPageShell } from "@/components/shared/legal-page-shell";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "LaunchForge terms of service starter page by MH Horizon."
};

const sections = [
  {
    heading: "Use of LaunchForge",
    body:
      "LaunchForge Beta is designed to help users manage launch projects, generate Launch Radar checklists, track readiness, review rule-based reports, save Brand Vault profiles, create template-based captions, export template-based launch graphics, publish Dispatch pages, run website audits, use client review links, submit feedback, and manage paid plan access."
  },
  {
    heading: "User responsibilities",
    body:
      "Users are responsible for the accuracy, legality, and ownership of any project content, checklist decisions, brand assets, launch copy, screenshots, or public updates they add. Users must not use Auto Website Audit against internal systems, private networks, unauthorized targets, or URLs they are not allowed to check."
  },
  {
    heading: "No guaranteed launch outcome",
    body:
      "LaunchForge can organize launch preparation and track public engagement signals, but MH Horizon does not guarantee launch success, traffic, sales, platform approval, funding, rankings, uptime of third-party links, or business results from using the product."
  },
  {
    heading: "Beta limitations",
    body:
      "LaunchForge Beta is still being tested. Auto Website Audit is basic public-signal checking, not a security scan or legal review. Analytics are lightweight engagement counters. Caption, template, and Launch Studio outputs are template-based and not AI-generated."
  },
  {
    heading: "User-generated and public content",
    body:
      "Users are responsible for content published through Dispatch pages, review links, captions, assets, URLs, and public updates. MH Horizon may disable public pages that violate law, safety, abuse, or platform policies."
  },
  {
    heading: "Paid plans and billing",
    body:
      "LaunchForge offers Free, Pro, and Studio plan access. Paid monthly plan orders are created through Razorpay and plan access is unlocked only after server-side payment signature verification. Limits may apply to projects, audits, captions, Launch Studio designs, PNG exports, Dispatch public pages, premium templates, and branding removal."
  },
  {
    heading: "Beta pricing and availability",
    body:
      "LaunchForge Beta pricing, limits, and features may change with notice as the product matures. Saved work is not intentionally deleted when a plan expires or changes, but new usage can be limited by the effective plan."
  },
  {
    heading: "Changes to terms",
    body:
      "MH Horizon may update these starter terms as LaunchForge gains authentication, project storage, public publishing, billing, and advanced product features."
  }
];

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms of Service"
      updated="May 31, 2026"
      intro="These Terms describe the intended use of LaunchForge Beta by MH Horizon, including dashboard features, public Dispatch pages, website audits, client review links, lightweight analytics, and Razorpay-backed paid plan access."
      sections={sections}
    />
  );
}
