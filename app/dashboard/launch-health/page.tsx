import type { Metadata } from "next";
import { LaunchHealthIndexClient } from "@/components/launch-health/launch-health-index-client";

export const metadata: Metadata = {
  title: "Launch Health"
};

export default function LaunchHealthPage() {
  return <LaunchHealthIndexClient />;
}
