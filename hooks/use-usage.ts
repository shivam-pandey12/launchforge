"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { getCurrentMonthKey } from "@/lib/billing/month";
import { normalizeUsage } from "@/lib/billing/usage";
import type { UsageSnapshot } from "@/lib/billing/types";

export function useUsage(monthKey = getCurrentMonthKey()) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [usage, setUsage] = useState<UsageSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db) return;

    return onSnapshot(
      doc(db, "users", user.uid, "usage", monthKey),
      (snapshot) => {
        setUsage(normalizeUsage(snapshot.data(), user.uid, monthKey));
        setError(null);
      },
      (snapshotError) => setError(mapFirebaseError(snapshotError))
    );
  }, [db, monthKey, user]);

  if (!user) return { usage: null, loading: false, error: null, monthKey };
  if (!db) return { usage: null, loading: false, error: "Firebase is not configured yet.", monthKey };

  return {
    usage: usage || normalizeUsage(undefined, user.uid, monthKey),
    loading: !usage,
    error,
    monthKey
  };
}
