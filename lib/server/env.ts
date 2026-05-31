type EnvGroup = {
  label: string;
  ready: boolean;
  present: string[];
  missing: string[];
  optionalMissing: string[];
};

function hasEnv(name: string) {
  return Boolean(process.env[name]?.trim());
}

function group(label: string, required: string[], optional: string[] = []): EnvGroup {
  const present = required.filter(hasEnv);
  const missing = required.filter((name) => !hasEnv(name));
  const optionalMissing = optional.filter((name) => !hasEnv(name));

  return {
    label,
    ready: missing.length === 0,
    present,
    missing,
    optionalMissing
  };
}

export function getEnvironmentDiagnostics() {
  const firebaseClient = group("Firebase client", [
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID"
  ], [
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
  ]);

  const firebaseAdmin = group("Firebase Admin", [
    "FIREBASE_ADMIN_PROJECT_ID",
    "FIREBASE_ADMIN_CLIENT_EMAIL",
    "FIREBASE_ADMIN_PRIVATE_KEY"
  ], [
    "ADMIN_OWNER_EMAIL"
  ]);

  const razorpay = group("Razorpay", [
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "NEXT_PUBLIC_RAZORPAY_KEY_ID"
  ], [
    "RAZORPAY_WEBHOOK_SECRET"
  ]);

  const app = group("Application", ["NEXT_PUBLIC_APP_URL"]);

  return {
    firebaseClient,
    firebaseAdmin,
    razorpay,
    app,
    ready: firebaseClient.ready && firebaseAdmin.ready && razorpay.ready && app.ready
  };
}
