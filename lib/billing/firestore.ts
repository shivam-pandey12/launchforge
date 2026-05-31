import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type QueryDocumentSnapshot,
  Timestamp
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { paymentStatuses, planIds, type PaymentRecord, type PaymentStatus, type PlanId } from "./types";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safePlan(value: unknown): PlanId {
  return planIds.includes(value as PlanId) ? (value as PlanId) : "free";
}

function safePaymentStatus(value: unknown): PaymentStatus {
  return paymentStatuses.includes(value as PaymentStatus) ? (value as PaymentStatus) : "created";
}

export function normalizePayment(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): PaymentRecord {
  const data = snapshot.data();
  return {
    id: String(data.id || snapshot.id),
    userId: String(data.userId || ""),
    provider: "razorpay",
    plan: safePlan(data.plan),
    amount: Number(data.amount || 0),
    currency: "INR",
    status: safePaymentStatus(data.status),
    razorpayOrderId: String(data.razorpayOrderId || ""),
    razorpayPaymentId: String(data.razorpayPaymentId || ""),
    razorpaySignature: String(data.razorpaySignature || ""),
    razorpaySubscriptionId: String(data.razorpaySubscriptionId || ""),
    receipt: String(data.receipt || ""),
    createdAt: timestampOrNull(data.createdAt),
    verifiedAt: timestampOrNull(data.verifiedAt),
    rawEventType: String(data.rawEventType || ""),
    failureReason: String(data.failureReason || "")
  };
}

export function subscribeToPayments(
  uid: string,
  onNext: (payments: PaymentRecord[]) => void,
  onError: (message: string) => void
) {
  const db = getFirebaseDb();
  if (!db) {
    onError("Firebase is not configured yet.");
    return () => {};
  }

  return onSnapshot(
    query(collection(doc(db, "users", uid), "payments"), orderBy("createdAt", "desc")),
    (snapshot) => onNext(snapshot.docs.map(normalizePayment)),
    (error) => onError(mapFirebaseError(error))
  );
}
