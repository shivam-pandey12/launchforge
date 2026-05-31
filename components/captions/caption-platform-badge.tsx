import { Badge } from "@/components/ui/badge";
import type { CaptionPlatform, CaptionStatus, CaptionTone } from "@/lib/captions/types";

export function CaptionPlatformBadge({ platform }: { platform: CaptionPlatform }) {
  return <Badge variant="soft">{platform}</Badge>;
}

export function CaptionToneBadge({ tone }: { tone: CaptionTone }) {
  return <Badge variant="outline">{tone}</Badge>;
}

export function CaptionStatusBadge({ status }: { status: CaptionStatus }) {
  return <Badge variant={status === "Archived" ? "outline" : "gold"}>{status}</Badge>;
}

