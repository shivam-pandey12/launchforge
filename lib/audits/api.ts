import { messageForAuditError, type AuditErrorCode } from "./errors";
import type { AuditRunResponse } from "./types";

export async function runAuditRequest({
  projectId,
  websiteUrl,
  idToken
}: {
  projectId: string;
  websiteUrl: string;
  idToken: string;
}) {
  const response = await fetch("/api/audit/run", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${idToken}`
    },
    body: JSON.stringify({ projectId, websiteUrl })
  });

  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    errorCode?: AuditErrorCode;
    errorMessage?: string;
    error?: string;
    auditId?: string;
    status?: string;
    auditScore?: number;
    auditLevel?: string;
  };

  if (!response.ok) {
    const error = new Error(
      data.errorMessage ||
      data.error ||
      messageForAuditError((data.errorCode as AuditErrorCode) || "AUDIT_FAILED")
    ) as Error & { code?: AuditErrorCode };
    error.code = data.errorCode as AuditErrorCode;
    throw error;
  }

  return data as AuditRunResponse;
}
