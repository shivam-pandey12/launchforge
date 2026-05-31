import type { Timestamp } from "firebase/firestore";

export function formatFirestoreDate(value: Timestamp | null | undefined, fallback = "Not set") {
  if (!value) {
    return fallback;
  }

  return value.toDate().toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function formatInputDate(value: string, fallback = "Not set") {
  if (!value) {
    return fallback;
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
