import crypto from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getDefaultEntitlements, getPlanConfig } from "@/lib/billing/plans";
import { safeBillingEventId, verifyRazorpayWebhookSignature } from "@/lib/billing/razorpay";
import type { PlanId } from "@/lib/billing/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function getEventId(rawBody: string, eventType: string, entityId: string) {
  if (entityId) return safeBillingEventId(`${eventType}_${entityId}`);
  return safeBillingEventId(`${eventType}_${crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 24)}`);
}

function planExpiryDate() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  return expiresAt;
}

async function activatePlanFromPayment(payment: Record<string, unknown>, rawEventType: string) {
  const notes = (payment.notes || {}) as Record<string, unknown>;
  const uid = String(notes.userId || "");
  const plan = String(notes.plan || "") as PlanId;
  const orderId = String(payment.order_id || "");
  const paymentId = String(payment.id || "");

  if (!uid || (plan !== "pro" && plan !== "studio") || !orderId) return false;

  const db = getAdminDb();
  const planConfig = getPlanConfig(plan);
  await db.collection("users").doc(uid).collection("payments").doc(orderId).set(
    {
      id: orderId,
      userId: uid,
      provider: "razorpay",
      plan,
      amount: Number(payment.amount || planConfig.amountPaise),
      currency: "INR",
      status: rawEventType === "payment.failed" ? "failed" : "paid",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: "",
      razorpaySubscriptionId: "",
      receipt: String(payment.receipt || ""),
      rawEventType,
      failureReason: rawEventType === "payment.failed" ? "Razorpay reported payment failure." : "",
      createdAt: FieldValue.serverTimestamp(),
      verifiedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  if (rawEventType === "payment.captured") {
    await db.collection("users").doc(uid).set(
      {
        plan,
        planStatus: "active",
        planStartedAt: FieldValue.serverTimestamp(),
        planExpiresAt: Timestamp.fromDate(planExpiryDate()),
        billingUpdatedAt: FieldValue.serverTimestamp(),
        subscriptionId: orderId,
        subscriptionProvider: "razorpay",
        entitlements: getDefaultEntitlements(plan),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  }

  if (rawEventType === "payment.failed") {
    await db.collection("users").doc(uid).set(
      {
        planStatus: "payment_failed",
        billingUpdatedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  }

  return true;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  try {
    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return jsonError("Invalid Razorpay webhook signature.", 400);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook verification failed.";
    return jsonError(message, 500);
  }

  const event = JSON.parse(rawBody || "{}") as Record<string, unknown>;
  const eventType = String(event.event || "unknown");
  const payment = ((event.payload as Record<string, unknown> | undefined)?.payment as Record<string, unknown> | undefined)?.entity as
    | Record<string, unknown>
    | undefined;
  const entityId = String(payment?.id || "");
  const eventId = getEventId(rawBody, eventType, entityId);
  const db = getAdminDb();
  const eventRef = db.collection("billingEvents").doc(eventId);
  const existing = await eventRef.get();

  if (existing.exists && existing.data()?.processed === true) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  let processed = false;
  if ((eventType === "payment.captured" || eventType === "payment.failed") && payment) {
    processed = await activatePlanFromPayment(payment, eventType);
  }

  await eventRef.set(
    {
      provider: "razorpay",
      eventType,
      userId: String(((payment?.notes || {}) as Record<string, unknown>).userId || ""),
      plan: String(((payment?.notes || {}) as Record<string, unknown>).plan || ""),
      razorpayOrderId: String(payment?.order_id || ""),
      razorpayPaymentId: String(payment?.id || ""),
      razorpaySubscriptionId: "",
      processed,
      createdAt: FieldValue.serverTimestamp(),
      raw: event
    },
    { merge: true }
  );

  return NextResponse.json({ received: true, processed });
}
