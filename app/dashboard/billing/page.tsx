import type { Metadata } from "next";
import { BillingDashboardClient } from "@/components/billing/billing-dashboard-client";

export const metadata: Metadata = {
  title: "Billing"
};

export default function BillingPage() {
  return <BillingDashboardClient />;
}
