"use client";

import { Check, Copy, Send, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { trackPublicAnalytics } from "@/lib/public-pages/analytics";
import { absoluteUrl, buildShareUrls } from "@/lib/public-pages/share";
import { cn } from "@/lib/utils";

export function ShareButtons({
  publicSlug,
  postSlug,
  path,
  title,
  text,
  compact = false,
  className
}: {
  publicSlug: string;
  postSlug?: string;
  path: string;
  title: string;
  text?: string;
  compact?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const shareUrl = useMemo(() => {
    if (typeof window !== "undefined") return `${window.location.origin}${path}`;
    return absoluteUrl(path);
  }, [path]);
  const urls = useMemo(() => buildShareUrls(shareUrl, title), [shareUrl, title]);

  async function track(eventType: "share_click" | "copy_link") {
    await trackPublicAnalytics({ eventType, publicSlug, postSlug }, { dedupe: true });
  }

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
    await track("copy_link");
  }

  async function nativeShare() {
    try {
      if (typeof navigator.share !== "function") {
        await copyLink();
        return;
      }
      await navigator.share({ title, text: text || title, url: shareUrl });
      await track("share_click");
    } catch {
      // Native share can be cancelled by the user; that should stay quiet.
    }
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button type="button" variant="secondary" size={compact ? "sm" : "md"} onClick={copyLink}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </Button>
      <Button type="button" variant="secondary" size={compact ? "sm" : "md"} onClick={nativeShare} aria-label="Share this page">
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Share
      </Button>
      <a
        href={urls.x}
        target="_blank"
        rel="noreferrer"
        onClick={() => void track("share_click")}
        className={cn(
          "premium-focus inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 font-semibold text-[var(--foreground)] transition hover:bg-white/82",
          compact ? "h-9 px-3 text-xs" : "h-11 px-4 text-sm"
        )}
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        X
      </a>
      <a
        href={urls.linkedin}
        target="_blank"
        rel="noreferrer"
        onClick={() => void track("share_click")}
        className={cn(
          "premium-focus inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 font-semibold text-[var(--foreground)] transition hover:bg-white/82",
          compact ? "h-9 px-3 text-xs" : "h-11 px-4 text-sm"
        )}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        LinkedIn
      </a>
      <a
        href={urls.whatsapp}
        target="_blank"
        rel="noreferrer"
        onClick={() => void track("share_click")}
        className={cn(
          "premium-focus inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/58 font-semibold text-[var(--foreground)] transition hover:bg-white/82",
          compact ? "h-9 px-3 text-xs" : "h-11 px-4 text-sm"
        )}
      >
        WhatsApp
      </a>
    </div>
  );
}
