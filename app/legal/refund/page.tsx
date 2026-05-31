import type { Metadata } from "next";
import { LegalPageShell } from "@/components/shared/legal-page-shell";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "LaunchForge refund policy starter page by MH Horizon."
};

const sections = [
  {
    heading: "Current billing status",
    body:
      "LaunchForge Beta paid plan checkout is handled through Razorpay. Pro and Studio are monthly access plans, and payment history is visible from the dashboard Billing page after checkout starts."
  },
  {
    heading: "Refund handling",
    body:
      "Refund requests are handled through MH Horizon support. Users should include the account email, Razorpay payment reference, order reference, plan, charge date, and a short reason so the payment can be investigated."
  },
  {
    heading: "Accidental charges",
    body:
      "If an accidental or duplicate charge occurs, contact MH Horizon through the published support channel as soon as possible. Refund eligibility may depend on payment status, usage, and Razorpay settlement constraints."
  },
  {
    heading: "Digital product nature",
    body:
      "LaunchForge provides digital tools, templates, reports, audits, public pages, and export workflows. Existing project data is not deleted on downgrade or expiry, but new usage can be limited by the effective plan."
  },
  {
    heading: "Beta feature limits",
    body:
      "Some beta features, including website audits, PNG exports, premium templates, public pages, team members, review links, and branding removal, depend on plan entitlements. Refund decisions do not guarantee restoration of consumed usage limits."
  },
  {
    heading: "Beta pricing changes",
    body:
      "LaunchForge Beta pricing and limits may change with notice. If pricing changes, saved project work is not intentionally deleted; plan limits mainly restrict new usage after expiry, downgrade, or failed renewal."
  }
];

export default function RefundPage() {
  return (
    <LegalPageShell
      title="Refund Policy"
      updated="May 31, 2026"
      intro="This Refund Policy reflects the current Razorpay-backed billing model for LaunchForge paid plan access."
      sections={sections}
    />
  );
}
