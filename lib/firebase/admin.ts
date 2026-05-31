import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export type FirebaseAdminDiagnosticCode =
  | "missing_project_id"
  | "missing_client_email"
  | "missing_private_key"
  | "invalid_private_key_format"
  | "admin_initialized";

function normalizePrivateKey(rawKey: string) {
  let privateKey = rawKey.trim().replace(/\\r/g, "\r").replace(/\\n/g, "\n");
  const trimWrappingQuotes = (value: string) => {
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      return value.slice(1, -1);
    }

    return value.replace(/^["']/, "").replace(/["']$/, "");
  };

  privateKey = trimWrappingQuotes(privateKey);
  privateKey = trimWrappingQuotes(privateKey.trim().replace(/,+$/, "").trim());

  return privateKey.trim();
}

function isPrivateKeyFormatValid(privateKey: string | undefined) {
  if (!privateKey) return false;
  return privateKey.includes("-----BEGIN PRIVATE KEY-----") && privateKey.includes("-----END PRIVATE KEY-----");
}

function getPrivateKey() {
  const rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY;
  if (!rawKey) return undefined;

  return normalizePrivateKey(rawKey);
}

export function getFirebaseAdminDiagnostics() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = getPrivateKey();
  const issues: FirebaseAdminDiagnosticCode[] = [];

  if (!projectId) issues.push("missing_project_id");
  if (!clientEmail) issues.push("missing_client_email");
  if (!privateKey) issues.push("missing_private_key");
  if (privateKey && !isPrivateKeyFormatValid(privateKey)) issues.push("invalid_private_key_format");

  const configured = issues.length === 0;
  const initialized = getApps().length > 0;

  return {
    configured,
    initialized,
    ready: configured && initialized,
    status: initialized ? "admin_initialized" as const : configured ? "configured" as const : "not_configured" as const,
    issues,
    env: {
      FIREBASE_ADMIN_PROJECT_ID: Boolean(projectId),
      FIREBASE_ADMIN_CLIENT_EMAIL: Boolean(clientEmail),
      FIREBASE_ADMIN_PRIVATE_KEY: Boolean(privateKey),
      legacyAliasesDetected: Boolean(process.env.FIREBASE_PROJECT_ID || process.env.FIREBASE_CLIENT_EMAIL || process.env.FIREBASE_PRIVATE_KEY)
    }
  };
}

export function getFirebaseAdminApp(): App {
  if (getApps().length) {
    return getApps()[0];
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL || process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = getPrivateKey();

  if (!projectId || !clientEmail || !privateKey || !isPrivateKeyFormatValid(privateKey)) {
    throw new Error("Firebase Admin is not configured. Add private Admin SDK env vars to .env.local.");
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey
    })
  });
}

export function getAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminDb() {
  return getFirestore(getFirebaseAdminApp());
}

export async function verifyFirebaseIdToken(authorizationHeader: string | null) {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new Error("AUTH_REQUIRED");
  }

  const token = authorizationHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  return getAdminAuth().verifyIdToken(token);
}
