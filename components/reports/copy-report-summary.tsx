"use client";

import { useState } from "react";
import { ClipboardCopy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyReportSummary({ summary }: { summary: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function copySummary() {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(summary);
      setMessage("Summary copied");
    } catch {
      setMessage("Copy unavailable in this browser");
    }
  }

  return (
    <div className="print-hidden flex flex-col gap-2 sm:items-end">
      <Button type="button" variant="secondary" onClick={copySummary}>
        <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
        Copy summary
      </Button>
      {message ? <p className="text-xs font-semibold text-[var(--muted)]">{message}</p> : null}
    </div>
  );
}
