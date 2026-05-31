import { NextResponse } from "next/server";
import { collaborationJsonError, saveWorkspaceSettings } from "@/lib/collaboration/server";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const data = await saveWorkspaceSettings(request, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
