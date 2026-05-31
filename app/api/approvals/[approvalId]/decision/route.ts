import { NextResponse } from "next/server";
import { collaborationJsonError, decideApproval } from "@/lib/collaboration/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ approvalId: string }> }) {
  try {
    const { approvalId } = await params;
    const body = await request.json().catch(() => ({}));
    const data = await decideApproval(request, approvalId, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
