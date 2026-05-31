import crypto from "node:crypto";
import Razorpay from "razorpay";

export function getRazorpayKeyId() {
  return process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
}

export function getRazorpayKeySecret() {
  return process.env.RAZORPAY_KEY_SECRET || "";
}

export function getRazorpayWebhookSecret() {
  return process.env.RAZORPAY_WEBHOOK_SECRET || "";
}

export function getRazorpayClient() {
  const key_id = getRazorpayKeyId();
  const key_secret = getRazorpayKeySecret();

  if (!key_id || !key_secret) {
    throw new Error("Razorpay is not configured. Add Razorpay env vars and restart the dev server.");
  }

  return new Razorpay({ key_id, key_secret });
}

export function verifyRazorpayPaymentSignature({
  orderId,
  paymentId,
  signature
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const secret = getRazorpayKeySecret();
  if (!secret) throw new Error("Razorpay secret is not configured.");

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string | null) {
  const secret = getRazorpayWebhookSecret();
  if (!secret) throw new Error("Razorpay webhook secret is not configured.");
  if (!signature) return false;

  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function makeReceipt(uid: string, plan: string) {
  return `lf_${uid.slice(0, 8)}_${plan}_${Date.now().toString(36)}`.slice(0, 40);
}

export function safeBillingEventId(input: string) {
  return input.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 180);
}
