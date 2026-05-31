import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { jsonError, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ messageId: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { messageId } = await params;
    const body = await request.json().catch(() => ({}));
    const status = safeString(body.status, 40);
    const priority = safeString(body.priority, 40);
    if (!["Open", "In Progress", "Closed", "Archived"].includes(status)) return jsonError("Invalid support status.", 400);
    if (!["Low", "Medium", "High"].includes(priority)) return jsonError("Invalid support priority.", 400);
    const adminNotes = safeString(body.adminNotes, 3000);
    await actor.db.collection("supportMessages").doc(messageId).set({
      status,
      priority,
      adminNotes,
      assignedTo: actor.uid,
      resolvedAt: status === "Closed" || status === "Archived" ? FieldValue.serverTimestamp() : null,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await writeAdminLog({ actor, action: "support_message_updated", targetType: "supportMessage", targetId: messageId, description: `Support message moved to ${status}.`, metadata: { status, priority } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not update support message.", 403);
  }
}
