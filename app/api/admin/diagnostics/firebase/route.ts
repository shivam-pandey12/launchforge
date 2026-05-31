import { NextResponse } from "next/server";
import { jsonError, requireAdminRequest } from "@/lib/admin/server";
import { getFirebaseAdminDiagnostics } from "@/lib/firebase/admin";
import { getEnvironmentDiagnostics } from "@/lib/server/env";
import { logServerError } from "@/lib/server/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdminRequest(request);
    const diagnostics = getFirebaseAdminDiagnostics();
    const environment = getEnvironmentDiagnostics();

    return NextResponse.json({
      ok: true,
      diagnostics,
      environment
    });
  } catch (error) {
    logServerError("admin", "Admin diagnostics failed.", error);
    return jsonError(error instanceof Error ? error.message : "Admin diagnostics failed.", 403);
  }
}
