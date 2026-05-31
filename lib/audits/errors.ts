export const auditErrorCodes = [
  "AUTH_REQUIRED",
  "INVALID_TOKEN",
  "ADMIN_NOT_CONFIGURED",
  "PROJECT_NOT_FOUND",
  "PROJECT_ACCESS_DENIED",
  "INVALID_URL",
  "UNSAFE_URL_BLOCKED",
  "WEBSITE_UNREACHABLE",
  "AUDIT_TIMEOUT",
  "AUDIT_FAILED",
  "QUOTA_EXCEEDED",
  "COOLDOWN_ACTIVE"
] as const;

export type AuditErrorCode = (typeof auditErrorCodes)[number];

export class AuditApiError extends Error {
  code: AuditErrorCode;
  status: number;

  constructor(code: AuditErrorCode, message: string, status = 400) {
    super(message);
    this.name = "AuditApiError";
    this.code = code;
    this.status = status;
  }
}

export const auditErrorMessages: Record<AuditErrorCode, string> = {
  AUTH_REQUIRED: "Your dashboard session was not sent to the audit server. Refresh and try again.",
  INVALID_TOKEN: "Your dashboard session could not be verified. Refresh the page and try again.",
  ADMIN_NOT_CONFIGURED: "Website audit server is not configured correctly. Check Firebase Admin environment variables.",
  PROJECT_NOT_FOUND: "This project could not be found.",
  PROJECT_ACCESS_DENIED: "You can only audit your own projects.",
  INVALID_URL: "Enter a valid public website URL.",
  UNSAFE_URL_BLOCKED: "That URL points to a private, local, internal, or unsupported network target and cannot be audited.",
  WEBSITE_UNREACHABLE: "LaunchForge could not reach this website safely.",
  AUDIT_TIMEOUT: "The website took too long to respond.",
  AUDIT_FAILED: "LaunchForge could not complete the audit. Please try again.",
  QUOTA_EXCEEDED: "Monthly website audit limit reached. Upgrade to run more audits.",
  COOLDOWN_ACTIVE: "Please wait a few seconds before running another audit for this project."
};

export function messageForAuditError(code: AuditErrorCode, fallback?: string) {
  return auditErrorMessages[code] || fallback || auditErrorMessages.AUDIT_FAILED;
}

export function inferAuditErrorCode(error: unknown): AuditErrorCode {
  const message = error instanceof Error ? error.message : String(error || "");
  const code = typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code || "")
    : "";

  if (message === "AUTH_REQUIRED") return "AUTH_REQUIRED";
  if (code.startsWith("auth/")) return "INVALID_TOKEN";
  if (message.includes("Firebase Admin is not configured")) return "ADMIN_NOT_CONFIGURED";
  if (message.includes("valid public website URL") || message.includes("valid public URL")) return "INVALID_URL";
  if (
    message.includes("Private") ||
    message.includes("private") ||
    message.includes("unsafe") ||
    message.includes("unsupported") ||
    message.includes("credentials")
  ) {
    return "UNSAFE_URL_BLOCKED";
  }
  if (message.includes("too long to respond")) return "AUDIT_TIMEOUT";
  if (message.includes("could not reach")) return "WEBSITE_UNREACHABLE";

  return "AUDIT_FAILED";
}
