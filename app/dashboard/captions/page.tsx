import type { Metadata } from "next";
import { CaptionsIndexClient } from "@/components/captions/captions-index-client";

export const metadata: Metadata = {
  title: "Caption Studio"
};

export default function CaptionsPage() {
  return <CaptionsIndexClient />;
}

