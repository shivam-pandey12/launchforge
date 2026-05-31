import type { Metadata } from "next";
import { AuditsIndexClient } from "@/components/audits/audits-index-client";

export const metadata: Metadata = {
  title: "Website Audits"
};

export default function AuditsPage() {
  return <AuditsIndexClient />;
}
