import { getFirestore, type Firestore } from "firebase/firestore";
import { getFirebaseApp } from "./client";

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}
