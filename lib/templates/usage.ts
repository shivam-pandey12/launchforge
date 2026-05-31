"use client";

import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { TemplateUsageInput } from "./types";

export async function logTemplateUsage(input: TemplateUsageInput) {
  const db = getFirebaseDb();
  if (!db || !input.userId) return;

  const ref = doc(collection(db, "users", input.userId, "templateUsage"));
  await setDoc(ref, {
    id: ref.id,
    userId: input.userId,
    projectId: input.projectId,
    module: input.module,
    templateKey: input.templateKey,
    action: input.action,
    planAtUse: input.planAtUse,
    createdAt: serverTimestamp()
  });
}
