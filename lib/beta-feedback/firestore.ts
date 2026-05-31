"use client";

import {
  collection,
  doc,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import {
  betaFeedbackCategories,
  betaFeedbackModules,
  betaFeedbackStatuses,
  type BetaFeedback,
  type BetaFeedbackCategory,
  type BetaFeedbackInput,
  type BetaFeedbackModule,
  type BetaFeedbackStatus
} from "./types";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

function safeRating(value: unknown) {
  const rating = Number(value || 0);
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return null;
  return Math.round(rating);
}

export function normalizeBetaFeedback(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): BetaFeedback {
  const data = snapshot.data();
  return {
    id: String(data.id || snapshot.id),
    userId: String(data.userId || ""),
    email: String(data.email || ""),
    name: String(data.name || "LaunchForge user"),
    category: safeOption<BetaFeedbackCategory>(data.category, betaFeedbackCategories, "Other"),
    module: safeOption<BetaFeedbackModule>(data.module, betaFeedbackModules, "Other"),
    rating: safeRating(data.rating),
    message: String(data.message || ""),
    pagePath: String(data.pagePath || ""),
    status: safeOption<BetaFeedbackStatus>(data.status, betaFeedbackStatuses, "New"),
    adminNotes: String(data.adminNotes || ""),
    userAgentCategory: String(data.userAgentCategory || "unknown"),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export async function createBetaFeedback(values: BetaFeedbackInput) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const ref = doc(collection(db, "betaFeedback"));
  await setDoc(ref, {
    id: ref.id,
    userId: values.userId,
    email: values.email.trim().toLowerCase(),
    name: values.name.trim() || "LaunchForge user",
    category: values.category,
    module: values.module,
    rating: values.rating,
    message: values.message.trim(),
    pagePath: values.pagePath.slice(0, 500),
    status: "New",
    adminNotes: "",
    userAgentCategory: values.userAgentCategory || "unknown",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return ref.id;
}
