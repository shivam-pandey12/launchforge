import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getCurrentMonthKey } from "./month";
import type { UsageSnapshot } from "./types";

export type UsageIncrementKey =
  | "pngExportsUsed"
  | "auditsUsed"
  | "captionsCreated"
  | "designsCreated"
  | "projectsCreated"
  | "publicPagesEnabled";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

export function normalizeUsage(data: DocumentData | undefined, userId: string, monthKey = getCurrentMonthKey()): UsageSnapshot {
  return {
    userId,
    monthKey,
    pngExportsUsed: Number(data?.pngExportsUsed || 0),
    auditsUsed: Number(data?.auditsUsed || 0),
    captionsCreated: Number(data?.captionsCreated || 0),
    designsCreated: Number(data?.designsCreated || 0),
    projectsCreated: Number(data?.projectsCreated || 0),
    publicPagesEnabled: Number(data?.publicPagesEnabled || 0),
    createdAt: timestampOrNull(data?.createdAt),
    updatedAt: timestampOrNull(data?.updatedAt)
  };
}

export async function getUserMonthlyUsage(uid: string, monthKey = getCurrentMonthKey()) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const snapshot = await getDoc(doc(db, "users", uid, "usage", monthKey));
  return normalizeUsage(snapshot.data(), uid, monthKey);
}

export async function incrementUsage(uid: string, key: UsageIncrementKey, amount = 1, monthKey = getCurrentMonthKey()) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const usageRef = doc(db, "users", uid, "usage", monthKey);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(usageRef);
    const current = normalizeUsage(snapshot.data(), uid, monthKey);
    transaction.set(
      usageRef,
      {
        userId: uid,
        monthKey,
        pngExportsUsed: current.pngExportsUsed + (key === "pngExportsUsed" ? amount : 0),
        auditsUsed: current.auditsUsed + (key === "auditsUsed" ? amount : 0),
        captionsCreated: current.captionsCreated + (key === "captionsCreated" ? amount : 0),
        designsCreated: current.designsCreated + (key === "designsCreated" ? amount : 0),
        projectsCreated: current.projectsCreated + (key === "projectsCreated" ? amount : 0),
        publicPagesEnabled: current.publicPagesEnabled + (key === "publicPagesEnabled" ? amount : 0),
        createdAt: current.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  });
}

export async function initializeUsage(uid: string, monthKey = getCurrentMonthKey()) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  await setDoc(
    doc(db, "users", uid, "usage", monthKey),
    {
      userId: uid,
      monthKey,
      pngExportsUsed: 0,
      auditsUsed: 0,
      captionsCreated: 0,
      designsCreated: 0,
      projectsCreated: 0,
      publicPagesEnabled: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}
