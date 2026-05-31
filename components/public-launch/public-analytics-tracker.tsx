"use client";

import { useEffect } from "react";
import { type PublicAnalyticsEvent, trackPublicAnalytics } from "@/lib/public-pages/analytics";

export function PublicAnalyticsTracker({
  eventType,
  publicSlug,
  postSlug
}: {
  eventType: PublicAnalyticsEvent;
  publicSlug: string;
  postSlug?: string;
}) {
  useEffect(() => {
    void trackPublicAnalytics({ eventType, publicSlug, postSlug }, { dedupe: true });
  }, [eventType, postSlug, publicSlug]);

  return null;
}
