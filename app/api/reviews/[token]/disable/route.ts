import { NextResponse } from "next/server";
import { collaborationJsonError, disableClientReview } from "@/lib/collaboration/server";

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const data = await disableClientReview(request, token);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
