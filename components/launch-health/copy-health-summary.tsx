"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildLaunchHealthCopy } from "@/lib/launch-health/summary";
import type { LaunchHealthReport } from "@/lib/launch-health/types";

export function CopyHealthSummary({ report }: { report: LaunchHealthReport }) {
  const [message, setMessage] = useState("");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildLaunchHealthCopy(report));
      setMessage("Copied");
    } catch {
      setMessage("Copy failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="secondary" onClick={handleCopy}>
        <Copy className="h-4 w-4" aria-hidden="true" />
        Copy summary
      </Button>
      {message ? <span className="text-sm font-semibold text-[var(--gold-deep)]">{message}</span> : null}
    </div>
  );
}
