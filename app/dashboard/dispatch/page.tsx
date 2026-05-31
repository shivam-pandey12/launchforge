import type { Metadata } from "next";
import { DispatchIndexClient } from "@/components/dispatch/dispatch-index-client";

export const metadata: Metadata = {
  title: "Dispatch"
};

export default function DispatchPage() {
  return <DispatchIndexClient />;
}
