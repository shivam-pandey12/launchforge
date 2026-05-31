import { NextResponse } from "next/server";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

export function safeJsonError(error: unknown, fallbackCode = "REQUEST_FAILED", fallbackStatus = 400) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { ok: false, errorCode: error.code, errorMessage: error.message },
      { status: error.status }
    );
  }

  const message = error instanceof Error && error.message ? error.message : "The request could not be completed.";
  return NextResponse.json(
    { ok: false, errorCode: fallbackCode, errorMessage: message },
    { status: fallbackStatus }
  );
}

export async function parseJsonBody<T = Record<string, unknown>>(request: Request, maxBytes = 24_000): Promise<T> {
  const text = await request.text();
  if (text.length > maxBytes) {
    throw new ApiError("BODY_TOO_LARGE", "The request body is too large.", 413);
  }

  if (!text.trim()) {
    return {} as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError("INVALID_JSON", "Send a valid JSON request body.", 400);
  }
}

export async function requireServerUser(request: Request) {
  try {
    return await verifyFirebaseIdToken(request.headers.get("authorization"));
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    throw new ApiError(message === "AUTH_REQUIRED" ? "AUTH_REQUIRED" : "INVALID_TOKEN", "Please login to continue.", 401);
  }
}

export async function requireServerAdmin(request: Request) {
  const token = await requireServerUser(request);
  const snapshot = await getAdminDb().collection("users").doc(token.uid).get();
  const role = snapshot.data()?.role;
  if (role !== "owner" && role !== "admin") {
    throw new ApiError("ADMIN_REQUIRED", "Admin access is required.", 403);
  }

  return {
    uid: token.uid,
    email: token.email || "",
    role
  };
}

export function safeString(value: unknown, maxLength = 1000) {
  return String(value || "").trim().slice(0, maxLength);
}
