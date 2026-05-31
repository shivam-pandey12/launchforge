import type { Metadata } from "next";
import { ReportsIndexClient } from "@/components/reports/reports-index-client";

export const metadata: Metadata = {
  title: "Reports"
};

export default function ReportsPage() {
  return <ReportsIndexClient />;
}
