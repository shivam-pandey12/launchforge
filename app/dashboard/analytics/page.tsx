import type { Metadata } from "next";
import { AnalyticsDashboardClient } from "@/components/analytics/analytics-dashboard-client";

export const metadata: Metadata = {
  title: "Analytics"
};

export default function AnalyticsPage() {
  return <AnalyticsDashboardClient />;
}
