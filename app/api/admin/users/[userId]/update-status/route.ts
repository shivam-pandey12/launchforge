import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { jsonError, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { userId } = await params;
    const body = await request.json().catch(() => ({}));
    const accountStatus = safeString(body.accountStatus, 40);
    if (!["active", "restricted", "suspended"].includes(accountStatus)) {
      return jsonError("Invalid account status.", 400);
    }
    await actor.db.collection("users").doc(userId).set({
      accountStatus,
      lastAdminActionAt: FieldValue.serverTimestamp(),
      lastAdminActionBy: actor.uid,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await writeAdminLog({ actor, action: "user_status_updated", targetType: "user", targetId: userId, targetUserId: userId, description: `Account status changed to ${accountStatus}.`, metadata: { accountStatus } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not update status.", 403);
  }
}
