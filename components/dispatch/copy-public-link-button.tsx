"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { absolutePublicUrl } from "@/lib/dispatch/utils";

export function CopyPublicLinkButton({
  path,
  label = "Copy link",
  variant = "secondary"
}: {
  path: string;
  label?: string;
  variant?: "primary" | "secondary" | "ghost" | "dark";
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(absolutePublicUrl(path));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Button type="button" variant={variant} onClick={handleCopy}>
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? "Copied" : label}
    </Button>
  );
}
