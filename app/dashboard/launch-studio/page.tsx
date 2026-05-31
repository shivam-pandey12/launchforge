import type { Metadata } from "next";
import { LaunchStudioIndexClient } from "@/components/launch-studio/launch-studio-index-client";

export const metadata: Metadata = {
  title: "Launch Studio"
};

export default function LaunchStudioPage() {
  return <LaunchStudioIndexClient />;
}
