import type { Metadata } from "next";
import { DashboardHomeClient } from "@/components/dashboard/dashboard-home-client";

export const metadata: Metadata = {
  title: "Overview"
};

export default function DashboardPage() {
  return <DashboardHomeClient />;
}
