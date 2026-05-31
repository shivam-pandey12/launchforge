import { NextResponse } from "next/server";
import { addClientReviewComment, collaborationJsonError } from "@/lib/collaboration/server";
import { checkInMemoryRateLimit, rateLimitMessage } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const body = await request.json().catch(() => ({}));
    const authorEmail = String(body?.authorEmail || body?.email || "anonymous").trim().toLowerCase().slice(0, 160);
    const limited = checkInMemoryRateLimit(`review-comment:${token}:${authorEmail}`, 60_000, 8);
    if (!limited.ok) {
      return NextResponse.json(
        { ok: false, errorCode: "RATE_LIMITED", errorMessage: rateLimitMessage(limited.retryAfterMs) },
        { status: 429 }
      );
    }

    const data = await addClientReviewComment(token, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
