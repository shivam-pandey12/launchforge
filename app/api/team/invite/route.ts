import { NextResponse } from "next/server";
import { collaborationJsonError, inviteWorkspaceMember } from "@/lib/collaboration/server";
import { checkInMemoryRateLimit, rateLimitMessage } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const workspaceId = String(body?.workspaceId || "unknown").slice(0, 120);
    const limited = checkInMemoryRateLimit(`team-invite:${workspaceId}`, 60_000, 20);
    if (!limited.ok) {
      return NextResponse.json(
        { ok: false, errorCode: "RATE_LIMITED", errorMessage: rateLimitMessage(limited.retryAfterMs) },
        { status: 429 }
      );
    }

    const data = await inviteWorkspaceMember(request, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
