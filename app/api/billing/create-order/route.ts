import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { getPlanConfig, getDefaultEntitlements } from "@/lib/billing/plans";
import { getRazorpayClient, getRazorpayKeyId, makeReceipt } from "@/lib/billing/razorpay";
import type { PlanId } from "@/lib/billing/types";
import { checkInMemoryRateLimit, rateLimitMessage } from "@/lib/server/rate-limit";
import { logServerError, logServerEvent } from "@/lib/server/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function safeErrorMessage(error: unknown) {
  return error instanceof Error && error.message ? error.message : "Could not create a billing order.";
}

async function parseBody(request: Request) {
  const body = (await request.json().catch(() => null)) as { plan?: unknown } | null;
  const plan = String(body?.plan || "") as PlanId;
  if (plan !== "pro" && plan !== "studio") {
    throw new Error("Choose Pro or Studio before starting checkout.");
  }
  return plan;
}

export async function POST(request: Request) {
  let uid = "";
  try {
    const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
    uid = token.uid;
  } catch {
    return jsonError("Please login before starting checkout.", 401);
  }

  try {
    const plan = await parseBody(request);
    const limited = checkInMemoryRateLimit(`billing-order:${uid}`, 60_000, 5);
    if (!limited.ok) {
      return jsonError(rateLimitMessage(limited.retryAfterMs), 429);
    }

    const planConfig = getPlanConfig(plan);
    const db = getAdminDb();
    const userSnapshot = await db.collection("users").doc(uid).get();

    if (!userSnapshot.exists) {
      return jsonError("Your LaunchForge profile was not found. Refresh and try again.", 404);
    }

    const receipt = makeReceipt(uid, plan);
    const order = await getRazorpayClient().orders.create({
      amount: planConfig.amountPaise,
      currency: planConfig.currency,
      receipt,
      notes: {
        userId: uid,
        plan,
        source: "launchforge_phase_11"
      }
    });

    await db.collection("users").doc(uid).collection("payments").doc(order.id).set({
      id: order.id,
      userId: uid,
      provider: "razorpay",
      plan,
      amount: planConfig.amountPaise,
      currency: planConfig.currency,
      status: "created",
      razorpayOrderId: order.id,
      razorpayPaymentId: "",
      razorpaySignature: "",
      razorpaySubscriptionId: "",
      receipt,
      createdAt: FieldValue.serverTimestamp(),
      verifiedAt: null,
      rawEventType: "",
      failureReason: ""
    });

    await db.collection("users").doc(uid).set(
      {
        planStatus: "payment_pending",
        entitlements: getDefaultEntitlements(userSnapshot.data()?.plan || "free"),
        billingUpdatedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    logServerEvent("billing", "info", "Razorpay order created.", {
      uid,
      plan,
      orderId: order.id
    });

    return NextResponse.json({
      orderId: order.id,
      amount: planConfig.amountPaise,
      currency: planConfig.currency,
      keyId: getRazorpayKeyId(),
      plan,
      name: planConfig.name,
      description: `${planConfig.name} monthly plan`
    });
  } catch (error) {
    logServerError("billing", "Billing order creation failed.", error, { uid });
    const message = safeErrorMessage(error);
    const status = message.includes("configured") ? 500 : 400;
    return jsonError(message, status);
  }
}
