import type { Metadata } from "next";
import { HelpIndexPage } from "@/components/help/help-pages";

export const metadata: Metadata = {
  title: "Help Center",
  description: "LaunchForge Beta help guides for launch projects, Radar, Health, Audits, Brand Vault, Captions, Launch Studio, Dispatch, Templates, Billing, and Team mode."
};

export default function HelpPage() {
  return <HelpIndexPage />;
}
