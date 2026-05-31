import type { Metadata } from "next";
import { PricingPageClient } from "@/components/billing/pricing-page-client";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "LaunchForge pricing tiers for Free, Pro, and Studio plans with Razorpay-powered monthly upgrades."
};

export default function PricingPage() {
  return <PricingPageClient />;
}
