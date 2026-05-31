import type { Metadata } from "next";
import { LegalPageShell } from "@/components/shared/legal-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "LaunchForge privacy policy starter page by MH Horizon."
};

const sections = [
  {
    heading: "Information we collect",
    body:
      "LaunchForge Beta uses Firebase Auth and Firestore for account access, user profiles, projects, checklist progress, readiness reports, Brand Vault profiles, captions, launch designs, Dispatch settings, client review links, beta feedback, support messages, and basic usage information needed to operate the product."
  },
  {
    heading: "How information may be used",
    body:
      "Information may be used to provide the dashboard, save launch projects, calculate readiness insights, respond to support requests, improve product quality, protect the service, and communicate important product updates."
  },
  {
    heading: "Payments and authentication",
    body:
      "Authentication is provided through Firebase. Paid plan checkout is handled through Razorpay. LaunchForge stores billing status, entitlement snapshots, payment references, and monthly usage counters needed to provide plan access and support."
  },
  {
    heading: "Public pages and lightweight analytics",
    body:
      "If you enable a Dispatch public page, LaunchForge publishes public-safe mirror data rather than exposing private project documents. Public pages can use lightweight counters for views, shares, copies, and CTA clicks. LaunchForge does not store IP addresses or visitor identity for these beta counters."
  },
  {
    heading: "Website audits and review links",
    body:
      "Auto Website Audit performs bounded public-signal checks only and stores audit summaries, not raw website HTML. Client review links expose selected snapshots through scoped review routes and should not be used for highly sensitive confidential material."
  },
  {
    heading: "Data sharing",
    body:
      "MH Horizon does not claim to sell user data. Service providers may process information only as needed for hosting, authentication, payments, communication, security, support, and product operations."
  },
  {
    heading: "Your choices",
    body:
      "Users can contact MH Horizon for account, access, or deletion requests through the support process made available for LaunchForge."
  },
  {
    heading: "Beta policy note",
    body:
      "This page is a plain-language beta policy for LaunchForge operations. It is not a promise of a full legal, security, compliance, or SEO audit. MH Horizon may update this policy as the product and support process mature."
  }
];

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      updated="May 31, 2026"
      intro="This Privacy Policy explains how LaunchForge Beta by MH Horizon handles account, project, public page, audit, billing, team/review, feedback, and lightweight analytics data in the current Firebase-backed product."
      sections={sections}
    />
  );
}
