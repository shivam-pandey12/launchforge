import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getUtcDayKey, getUtcMonthKey } from "@/lib/analytics/dates";
import { getBrowserCategory, getCountryCode, getDeviceCategory, getReferrerDomain, getTrafficSource, sanitizePath } from "@/lib/analytics/source";
import type { AnalyticsEventType } from "@/lib/analytics/types";
import { getAdminDb } from "@/lib/firebase/admin";
import { isPublicAnalyticsEvent, normalizeAnalyticsSlug } from "@/lib/public-pages/analytics";
import { logServerError } from "@/lib/server/logger";
import { checkInMemoryRateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const rollupFields: Record<AnalyticsEventType, string> = {
  launch_page_view: "launchPageViews",
  updates_page_view: "updatesPageViews",
  post_view: "postViews",
  cta_click: "ctaClicks",
  share_click: "shareClicks",
  copy_link: "copyLinks"
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const eventType = body?.eventType;
    const publicSlug = normalizeAnalyticsSlug(body?.publicSlug);
    const postSlug = normalizeAnalyticsSlug(body?.postSlug);
    const path = sanitizePath(body?.path);

    if (!isPublicAnalyticsEvent(eventType) || !publicSlug) {
      return NextResponse.json({ error: "Invalid analytics event." }, { status: 400 });
    }

    const db = getAdminDb();
    const pageRef = db.collection("publicLaunchPages").doc(publicSlug);
    const pageSnapshot = await pageRef.get();
    const page = pageSnapshot.data();

    if (!pageSnapshot.exists || page?.isPublic !== true || page?.disabledByAdmin === true) {
      return NextResponse.json({ error: "Public page is not available." }, { status: 404 });
    }

    const referrerDomain = getReferrerDomain(request.headers.get("referer") || request.headers.get("referrer"));
    const source = getTrafficSource(referrerDomain);
    const deviceCategory = getDeviceCategory(request.headers.get("user-agent"));
    const browserCategory = getBrowserCategory(request.headers.get("user-agent"));
    const limited = checkInMemoryRateLimit(
      `public-analytics:${publicSlug}:${eventType}:${postSlug || "page"}:${path}:${deviceCategory}:${browserCategory}`,
      10_000,
      12
    );

    if (!limited.ok) {
      return NextResponse.json({ ok: true, rateLimited: true });
    }

    const country =
      getCountryCode(request.headers.get("x-vercel-ip-country")) ||
      getCountryCode(request.headers.get("cf-ipcountry")) ||
      getCountryCode(request.headers.get("x-appengine-country"));
    const dayKey = getUtcDayKey();
    const monthKey = getUtcMonthKey();
    const ownerId = String(page.ownerId || "");
    const projectId = String(page.projectId || "");
    const rollupField = rollupFields[eventType];
    const batch = db.batch();
    const eventRef = pageRef.collection("analyticsEvents").doc();
    const pageDailyRef = pageRef.collection("analyticsDaily").doc(dayKey);

    const pageCounterUpdates: Record<string, unknown> = {};

    if (eventType === "launch_page_view") {
      pageCounterUpdates.viewCount = FieldValue.increment(1);
    }

    if (eventType === "updates_page_view") {
      pageCounterUpdates.updatesViewCount = FieldValue.increment(1);
    }

    if (eventType === "cta_click") {
      pageCounterUpdates.ctaClickCount = FieldValue.increment(1);
    }

    if (eventType === "copy_link" || eventType === "share_click") {
      pageCounterUpdates.shareCount = FieldValue.increment(1);
    }

    if (Object.keys(pageCounterUpdates).length > 0) {
      batch.update(pageRef, pageCounterUpdates);
    }

    if (eventType === "post_view" || ((eventType === "copy_link" || eventType === "share_click") && postSlug)) {
      if (!postSlug) {
        return NextResponse.json({ error: "Post slug is required for this event." }, { status: 400 });
      }

      const postRef = pageRef.collection("posts").doc(postSlug);
      const postSnapshot = await postRef.get();
      if (!postSnapshot.exists) {
        return NextResponse.json({ error: "Public post is not available." }, { status: 404 });
      }

      batch.update(postRef, {
        [eventType === "post_view" ? "viewCount" : "shareCount"]: FieldValue.increment(1)
      });
      batch.set(
        postRef.collection("analyticsDaily").doc(dayKey),
        {
          publicSlug,
          postSlug,
          projectId,
          ownerId,
          dayKey,
          monthKey,
          [rollupField]: FieldValue.increment(1),
          totalEvents: FieldValue.increment(1),
          sourceCounts: { [source]: FieldValue.increment(1) },
          deviceCounts: { [deviceCategory]: FieldValue.increment(1) },
          browserCounts: { [browserCategory]: FieldValue.increment(1) },
          ...(country ? { countryCounts: { [country]: FieldValue.increment(1) } } : {}),
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }

    batch.set(
      pageDailyRef,
      {
        publicSlug,
        projectId,
        ownerId,
        dayKey,
        monthKey,
        path,
        [rollupField]: FieldValue.increment(1),
        totalEvents: FieldValue.increment(1),
        sourceCounts: { [source]: FieldValue.increment(1) },
        deviceCounts: { [deviceCategory]: FieldValue.increment(1) },
        browserCounts: { [browserCategory]: FieldValue.increment(1) },
        ...(country ? { countryCounts: { [country]: FieldValue.increment(1) } } : {}),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    batch.set(eventRef, {
      id: eventRef.id,
      publicSlug,
      projectId,
      ownerId,
      eventType,
      path,
      postSlug: postSlug || "",
      referrerDomain,
      source,
      deviceCategory,
      browserCategory,
      country,
      dayKey,
      monthKey,
      createdAt: FieldValue.serverTimestamp()
    });

    await batch.commit();
    return NextResponse.json({ ok: true });
  } catch (error) {
    logServerError("analytics", "Public analytics tracking failed.", error);
    return NextResponse.json({ error: "Public analytics is unavailable right now." }, { status: 503 });
  }
}
