import { NextResponse } from "next/server";
import { collaborationJsonError, ensureDefaultWorkspaceForUser } from "@/lib/collaboration/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const data = await ensureDefaultWorkspaceForUser(request);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
