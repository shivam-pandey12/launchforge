import { NextResponse } from "next/server";
import { collaborationJsonError, updateWorkspaceMemberRole } from "@/lib/collaboration/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ memberId: string }> }) {
  try {
    const { memberId } = await params;
    const body = await request.json().catch(() => ({}));
    const data = await updateWorkspaceMemberRole(request, { ...body, memberId });
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
