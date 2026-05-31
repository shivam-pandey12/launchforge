import { NextResponse } from "next/server";
import { collaborationJsonError, resolveDashboardComment } from "@/lib/collaboration/server";

export async function POST(request: Request, { params }: { params: Promise<{ commentId: string }> }) {
  try {
    const { commentId } = await params;
    const data = await resolveDashboardComment(request, commentId);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
