import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { jsonError, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ publicSlug: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { publicSlug } = await params;
    const body = await request.json().catch(() => ({}));
    const reason = safeString(body.reason || "Disabled by admin.", 500);
    const ref = actor.db.collection("publicLaunchPages").doc(publicSlug);
    const snapshot = await ref.get();
    if (!snapshot.exists) return jsonError("Public page not found.", 404);
    const page = snapshot.data() || {};
    await ref.set({
      disabledByAdmin: true,
      disabledReason: reason,
      moderationStatus: "Disabled",
      disabledAt: FieldValue.serverTimestamp(),
      reviewedAt: FieldValue.serverTimestamp(),
      reviewedBy: actor.uid,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    await writeAdminLog({ actor, action: "public_page_disabled", targetType: "publicLaunchPage", targetId: publicSlug, targetUserId: String(page.ownerId || ""), description: reason, metadata: { publicSlug } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not disable public page.", 403);
  }
}
