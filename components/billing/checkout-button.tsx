"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { createBillingOrder, openRazorpayCheckout, verifyBillingPayment } from "@/lib/billing/razorpay-client";
import type { PlanId } from "@/lib/billing/types";
import { mapFirebaseError } from "@/lib/firebase/errors";

export function CheckoutButton({
  plan,
  children,
  className,
  onMessage
}: {
  plan: Exclude<PlanId, "free">;
  children?: React.ReactNode;
  className?: string;
  onMessage?: (message: { type: "success" | "error" | "info"; text: string }) => void;
}) {
  const { user, profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);

  async function handleCheckout() {
    if (!user) {
      window.location.href = `/login?plan=${plan}`;
      return;
    }

    setBusy(true);
    onMessage?.({ type: "info", text: "Preparing secure Razorpay checkout..." });

    try {
      const idToken = await user.getIdToken();
      const order = await createBillingOrder(plan, idToken);
      await openRazorpayCheckout({
        order,
        prefill: {
          name: profile?.name || user.displayName || "",
          email: profile?.email || user.email || ""
        },
        onDismiss: () => {
          setBusy(false);
          onMessage?.({ type: "info", text: "Checkout closed. Your plan was not changed." });
        },
        onSuccess: async (response) => {
          try {
            await verifyBillingPayment({
              plan,
              idToken: await user.getIdToken(true),
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            await refreshProfile();
            onMessage?.({ type: "success", text: "Payment verified. Your plan is active." });
          } catch (verificationError) {
            onMessage?.({ type: "error", text: mapFirebaseError(verificationError) });
          } finally {
            setBusy(false);
          }
        }
      });
    } catch (error) {
      setBusy(false);
      onMessage?.({ type: "error", text: mapFirebaseError(error) });
    }
  }

  return (
    <Button type="button" onClick={handleCheckout} disabled={busy} className={className}>
      <CreditCard className="h-4 w-4" aria-hidden="true" />
      {busy ? "Opening checkout..." : children || `Upgrade to ${plan}`}
    </Button>
  );
}
