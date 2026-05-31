import { NextResponse } from "next/server";
import { cancelApproval, collaborationJsonError } from "@/lib/collaboration/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ approvalId: string }> }) {
  try {
    const { approvalId } = await params;
    const data = await cancelApproval(request, approvalId);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
