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
    const adminNotes = safeString(body.adminNotes, 3000);
    await actor.db.collection("users").doc(userId).set({
      adminNotes,
      lastAdminActionAt: FieldValue.serverTimestamp(),
      lastAdminActionBy: actor.uid,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await writeAdminLog({ actor, action: "user_notes_updated", targetType: "user", targetId: userId, targetUserId: userId, description: "Admin notes updated.", metadata: { noteLength: adminNotes.length } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not save notes.", 403);
  }
}
