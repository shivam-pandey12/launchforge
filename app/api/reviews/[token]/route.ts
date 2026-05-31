import { NextResponse } from "next/server";
import { collaborationJsonError, getPublicReview } from "@/lib/collaboration/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const data = await getPublicReview(token);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
