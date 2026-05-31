import type { BillingCheckoutResult, PlanId } from "./types";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
};

let scriptPromise: Promise<void> | null = null;

export function loadRazorpayCheckout() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay checkout is only available in the browser."));
  }

  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay checkout could not load. Check your connection and try again."));
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function createBillingOrder(plan: Exclude<PlanId, "free">, idToken: string) {
  const response = await fetch("/api/billing/create-order", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ plan })
  });
  const data = (await response.json().catch(() => ({}))) as Partial<BillingCheckoutResult> & { error?: string };
  if (!response.ok || !data.orderId) {
    throw new Error(data.error || "Could not create a billing order.");
  }

  return data as BillingCheckoutResult;
}

export async function verifyBillingPayment({
  plan,
  idToken,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature
}: {
  plan: Exclude<PlanId, "free">;
  idToken: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const response = await fetch("/api/billing/verify-payment", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({
      plan,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature
    })
  });
  const data = (await response.json().catch(() => ({}))) as { success?: boolean; error?: string };
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Payment verification failed.");
  }

  return data;
}

export async function openRazorpayCheckout({
  order,
  prefill,
  onSuccess,
  onDismiss
}: {
  order: BillingCheckoutResult;
  prefill: { name?: string; email?: string };
  onSuccess: RazorpayCheckoutOptions["handler"];
  onDismiss?: () => void;
}) {
  await loadRazorpayCheckout();

  if (!window.Razorpay) {
    throw new Error("Razorpay checkout is not available yet.");
  }

  const checkout = new window.Razorpay({
    key: order.keyId,
    amount: order.amount,
    currency: order.currency,
    name: "LaunchForge by MH Horizon",
    description: order.description,
    order_id: order.orderId,
    prefill,
    theme: { color: "#D6B76A" },
    handler: onSuccess,
    modal: { ondismiss: onDismiss }
  });

  checkout.open();
}
