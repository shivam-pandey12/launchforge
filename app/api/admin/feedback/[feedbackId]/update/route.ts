import { FieldValue } from "firebase-admin/firestore";
import { jsonError, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";
import { betaFeedbackStatuses } from "@/lib/beta-feedback/types";

export async function POST(request: Request, { params }: { params: Promise<{ feedbackId: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { feedbackId } = await params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const status = safeString(body.status, 40);
    const adminNotes = safeString(body.adminNotes, 3000);

    if (!betaFeedbackStatuses.includes(status as (typeof betaFeedbackStatuses)[number])) {
      return jsonError("Choose a valid beta feedback status.", 400);
    }

    await actor.db.collection("betaFeedback").doc(feedbackId).set({
      status,
      adminNotes,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });

    await writeAdminLog({
      actor,
      action: "beta_feedback_updated",
      targetType: "betaFeedback",
      targetId: feedbackId,
      description: `Beta feedback marked ${status}.`,
      metadata: { status }
    });

    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not update beta feedback.", 403);
  }
}
