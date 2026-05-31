import { NextResponse } from "next/server";
import { jsonError, parsePlan, parsePlanStatus, planExpiryTimestamp, planUpdatePayload, requireAdminRequest, safeString, writeAdminLog } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const actor = await requireAdminRequest(request);
    const { userId } = await params;
    const body = await request.json().catch(() => ({}));
    const plan = parsePlan(body.plan);
    const planStatus = parsePlanStatus(body.planStatus);
    const expiresAt = planExpiryTimestamp(body.expiresAt);
    await actor.db.collection("users").doc(userId).set(planUpdatePayload(plan, planStatus, expiresAt), { merge: true });
    await writeAdminLog({
      actor,
      action: "user_plan_updated",
      targetType: "user",
      targetId: userId,
      targetUserId: userId,
      description: `Manual plan update to ${plan}/${plan === "free" ? "free" : planStatus}.`,
      metadata: { plan, planStatus: plan === "free" ? "free" : planStatus, expiresAt: safeString(body.expiresAt, 80) }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Could not update plan.", 403);
  }
}
