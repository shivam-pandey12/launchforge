import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { getDefaultEntitlements, getPlanConfig } from "@/lib/billing/plans";
import { verifyRazorpayPaymentSignature } from "@/lib/billing/razorpay";
import type { PlanId } from "@/lib/billing/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function parseBody(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const plan = String(body?.plan || "") as PlanId;
  const razorpayOrderId = String(body?.razorpay_order_id || "").trim();
  const razorpayPaymentId = String(body?.razorpay_payment_id || "").trim();
  const razorpaySignature = String(body?.razorpay_signature || "").trim();

  if (plan !== "pro" && plan !== "studio") throw new Error("Invalid billing plan.");
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw new Error("Payment verification details are missing.");
  }

  return { plan, razorpayOrderId, razorpayPaymentId, razorpaySignature };
}

function planExpiryDate() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  return expiresAt;
}

export async function POST(request: Request) {
  let uid = "";
  try {
    const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
    uid = token.uid;
  } catch {
    return jsonError("Please login before verifying payment.", 401);
  }

  try {
    const { plan, razorpayOrderId, razorpayPaymentId, razorpaySignature } = await parseBody(request);
    const db = getAdminDb();
    const paymentRef = db.collection("users").doc(uid).collection("payments").doc(razorpayOrderId);
    const paymentSnapshot = await paymentRef.get();

    if (!paymentSnapshot.exists) {
      return jsonError("This payment order was not found.", 404);
    }

    const payment = paymentSnapshot.data() || {};
    if (payment.userId !== uid || payment.plan !== plan) {
      return jsonError("This payment does not match your billing session.", 403);
    }

    const verified = verifyRazorpayPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature
    });

    if (!verified) {
      await paymentRef.set(
        {
          status: "failed",
          razorpayPaymentId,
          razorpaySignature,
          failureReason: "Signature verification failed.",
          verifiedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
      await db.collection("users").doc(uid).set(
        {
          planStatus: "payment_failed",
          billingUpdatedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
      return jsonError("Payment verification failed. Your plan was not changed.", 400);
    }

    const planConfig = getPlanConfig(plan);
    await paymentRef.set(
      {
        status: "paid",
        amount: planConfig.amountPaise,
        razorpayPaymentId,
        razorpaySignature,
        verifiedAt: FieldValue.serverTimestamp(),
        failureReason: ""
      },
      { merge: true }
    );

    await db.collection("users").doc(uid).set(
      {
        plan,
        planStatus: "active",
        planStartedAt: FieldValue.serverTimestamp(),
        planExpiresAt: Timestamp.fromDate(planExpiryDate()),
        billingCustomerEmail: "",
        billingUpdatedAt: FieldValue.serverTimestamp(),
        subscriptionId: razorpayOrderId,
        subscriptionProvider: "razorpay",
        entitlements: getDefaultEntitlements(plan),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    return NextResponse.json({ success: true, plan, expiresInDays: 30 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment verification failed.";
    const status = message.includes("configured") ? 500 : 400;
    return jsonError(message, status);
  }
}
