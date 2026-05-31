import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getDefaultEntitlements } from "@/lib/billing/plans";
import type { PlanId, PlanStatus } from "@/lib/billing/types";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import type { UserRole } from "@/types/user";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function safeString(value: unknown, max = 1000) {
  return String(value || "").trim().slice(0, max);
}

export async function requireAdminRequest(request: Request) {
  const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
  const db = getAdminDb();
  const actorSnapshot = await db.collection("users").doc(token.uid).get();
  const actor = actorSnapshot.data() || {};
  const role = actor.role === "owner" || actor.role === "admin" ? actor.role : "user";

  if (role !== "owner" && role !== "admin") {
    throw new Error("Admin access is required.");
  }

  return {
    uid: token.uid,
    email: String(actor.email || token.email || ""),
    role: role as UserRole,
    db
  };
}

export async function writeAdminLog({
  actor,
  action,
  targetType,
  targetId,
  targetUserId = "",
  description,
  metadata = {}
}: {
  actor: { uid: string; email: string; role: UserRole; db: ReturnType<typeof getAdminDb> };
  action: string;
  targetType: string;
  targetId: string;
  targetUserId?: string;
  description: string;
  metadata?: Record<string, unknown>;
}) {
  const logRef = actor.db.collection("adminLogs").doc();
  await logRef.set({
    id: logRef.id,
    actorUid: actor.uid,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    targetType,
    targetId,
    targetUserId,
    description,
    metadata,
    createdAt: FieldValue.serverTimestamp()
  });
}

export function parsePlan(value: unknown): PlanId {
  if (value === "pro" || value === "studio") return value;
  return "free";
}

export function parsePlanStatus(value: unknown): PlanStatus {
  if (value === "active" || value === "expired" || value === "cancelled" || value === "payment_pending" || value === "payment_failed") {
    return value;
  }
  return "free";
}

export function planExpiryTimestamp(value: unknown) {
  const raw = safeString(value, 80);
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return Timestamp.fromDate(date);
}

export function planUpdatePayload(plan: PlanId, planStatus: PlanStatus, expiresAt: Timestamp | null) {
  return {
    plan,
    planStatus: plan === "free" ? "free" : planStatus,
    planStartedAt: plan === "free" ? null : FieldValue.serverTimestamp(),
    planExpiresAt: plan === "free" ? null : expiresAt,
    subscriptionProvider: plan === "free" ? "" : "manual-admin",
    subscriptionId: plan === "free" ? "" : `manual_${Date.now().toString(36)}`,
    entitlements: getDefaultEntitlements(plan),
    billingUpdatedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  };
}
