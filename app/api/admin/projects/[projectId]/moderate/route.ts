import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { jsonError, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { projectId } = await params;
    const body = await request.json().catch(() => ({}));
    const action = safeString(body.action, 40);
    const adminNotes = safeString(body.adminNotes, 3000);
    const flaggedReason = safeString(body.flaggedReason, 500);
    const ref = actor.db.collection("projects").doc(projectId);
    const snapshot = await ref.get();
    if (!snapshot.exists) return jsonError("Project not found.", 404);
    const project = snapshot.data() || {};
    const update: Record<string, unknown> = {
      adminNotes,
      lastAdminActionAt: FieldValue.serverTimestamp(),
      lastAdminActionBy: actor.uid,
      updatedAt: FieldValue.serverTimestamp()
    };
    if (action === "flag") {
      update.flaggedByAdmin = true;
      update.flaggedReason = flaggedReason || "Flagged by admin.";
      update.moderationStatus = "Flagged";
    } else if (action === "reviewed") {
      update.flaggedByAdmin = false;
      update.flaggedReason = "";
      update.moderationStatus = "Active";
    } else if (action === "archive") {
      update.isArchived = true;
      update.status = "Archived";
      update.archivedAt = FieldValue.serverTimestamp();
      update.moderationStatus = "Disabled";
    } else {
      return jsonError("Invalid moderation action.", 400);
    }
    await ref.set(update, { merge: true });
    await writeAdminLog({ actor, action: action === "archive" ? "project_archived_by_admin" : "project_flagged", targetType: "project", targetId: projectId, targetUserId: String(project.ownerId || ""), description: flaggedReason || `Project ${action}.`, metadata: { action } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not moderate project.", 403);
  }
}
