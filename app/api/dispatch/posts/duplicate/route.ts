import { NextResponse } from "next/server";
import { dispatchJsonError, duplicateDispatchPostFromRequest } from "@/lib/dispatch/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const data = await duplicateDispatchPostFromRequest(request, body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return dispatchJsonError(error);
  }
}
