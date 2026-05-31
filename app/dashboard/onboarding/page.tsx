import type { Metadata } from "next";
import { OnboardingClient } from "@/components/onboarding/onboarding-client";

export const metadata: Metadata = {
  title: "Onboarding"
};

export default function DashboardOnboardingPage() {
  return <OnboardingClient />;
}
