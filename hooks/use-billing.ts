"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { getEffectiveEntitlements, getEffectivePlan, getPlanConfig, isPlanExpired } from "@/lib/billing/plans";
import { subscribeToPayments } from "@/lib/billing/firestore";
import type { PaymentRecord } from "@/lib/billing/types";
import { useUsage } from "@/hooks/use-usage";

export function useBilling() {
  const { user, profile, refreshProfile } = useAuth();
  const { usage, loading: usageLoading, error: usageError, monthKey } = useUsage();
  const [paymentState, setPaymentState] = useState<{
    uid: string;
    payments: PaymentRecord[];
    error: string | null;
  }>({ uid: "", payments: [], error: null });

  useEffect(() => {
    if (!user) return;

    return subscribeToPayments(
      user.uid,
      (nextPayments) => {
        setPaymentState({ uid: user.uid, payments: nextPayments, error: null });
      },
      (message) => {
        setPaymentState({ uid: user.uid, payments: [], error: message });
      }
    );
  }, [user]);

  return useMemo(() => {
    const effectivePlan = getEffectivePlan(profile);
    const planConfig = getPlanConfig(effectivePlan);
    const currentUid = user?.uid || "";
    const payments = currentUid && paymentState.uid === currentUid ? paymentState.payments : [];
    const paymentsLoading = Boolean(currentUid) && paymentState.uid !== currentUid;
    const paymentsError = currentUid && paymentState.uid === currentUid ? paymentState.error : null;
    return {
      profile,
      effectivePlan,
      planConfig,
      entitlements: getEffectiveEntitlements(profile),
      expired: isPlanExpired(profile),
      usage,
      monthKey,
      payments,
      loading: usageLoading || paymentsLoading,
      error: usageError || paymentsError,
      refreshProfile
    };
  }, [monthKey, paymentState, profile, refreshProfile, usage, usageError, usageLoading, user]);
}
