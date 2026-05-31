import { NextResponse } from "next/server";
import { addDashboardComment, collaborationJsonError } from "@/lib/collaboration/server";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const data = await addDashboardComment(request, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return collaborationJsonError(error);
  }
}
