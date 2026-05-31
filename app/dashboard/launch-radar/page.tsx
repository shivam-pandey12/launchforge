import type { Metadata } from "next";
import { LaunchRadarIndexClient } from "@/components/checklists/launch-radar-index-client";

export const metadata: Metadata = {
  title: "Launch Radar"
};

export default function LaunchRadarPage() {
  return <LaunchRadarIndexClient />;
}
