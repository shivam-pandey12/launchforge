import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { createFailedAuditResult, runWebsiteAudit } from "@/lib/audits/checks";
import { AuditApiError, inferAuditErrorCode, messageForAuditError, type AuditErrorCode } from "@/lib/audits/errors";
import { getAuditLevel } from "@/lib/audits/scoring";
import { assertSafePublicUrl, normalizeAuditUrl } from "@/lib/audits/url-safety";
import { getCurrentMonthKey } from "@/lib/billing/month";
import { getDefaultEntitlements } from "@/lib/billing/plans";
import type { PlanId } from "@/lib/billing/types";
import { getAdminDb, getFirebaseAdminDiagnostics, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { logServerError, logServerEvent } from "@/lib/server/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cooldownMs = 30_000;

function jsonError(errorCode: AuditErrorCode, status = 400, message?: string) {
  const errorMessage = message || messageForAuditError(errorCode);
  return NextResponse.json({ ok: false, errorCode, errorMessage }, { status });
}

function safeErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "LaunchForge could not complete the audit. Please try again.";
}

function authErrorResponse(error: unknown) {
  const message = safeErrorMessage(error);
  const code = typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code || "")
    : "";

  if (message.includes("Firebase Admin is not configured")) {
    return jsonError("ADMIN_NOT_CONFIGURED", 500);
  }

  if (message === "AUTH_REQUIRED" || message.includes("Please login")) {
    return jsonError("AUTH_REQUIRED", 401);
  }

  if (code.startsWith("auth/")) {
    return jsonError("INVALID_TOKEN", 401);
  }

  return jsonError("INVALID_TOKEN", 401);
}

function getTimestampMs(value: unknown) {
  if (value && typeof value === "object" && "toMillis" in value) {
    const maybeTimestamp = value as { toMillis: () => number };
    return maybeTimestamp.toMillis();
  }

  return 0;
}

function getEffectiveServerPlan(data: Record<string, unknown> | undefined): PlanId {
  const plan = data?.plan === "pro" || data?.plan === "studio" ? data.plan : "free";
  if (plan === "free") return "free";
  if (data?.planStatus !== "active") return "free";
  const expiresAt = data?.planExpiresAt;
  if (
    expiresAt &&
    typeof expiresAt === "object" &&
    "toDate" in expiresAt &&
    typeof (expiresAt as { toDate?: unknown }).toDate === "function" &&
    (expiresAt as { toDate: () => Date }).toDate().getTime() < Date.now()
  ) {
    return "free";
  }
  return plan;
}

async function parseBody(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { projectId?: unknown; websiteUrl?: unknown }
    | null;

  const projectId = String(body?.projectId || "").trim();
  const websiteUrl = String(body?.websiteUrl || "").trim();

  if (!projectId || projectId.length > 140) {
    throw new Error("Select a valid project before running an audit.");
  }

  return { projectId, websiteUrl };
}

export async function POST(request: Request) {
  let uid = "";

  try {
    const diagnostics = getFirebaseAdminDiagnostics();
    if (!diagnostics.configured) {
      return jsonError("ADMIN_NOT_CONFIGURED", 500);
    }

    const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
    uid = token.uid;
  } catch (error) {
    return authErrorResponse(error);
  }

  try {
    const { projectId, websiteUrl } = await parseBody(request);
    const db = getAdminDb();
    const projectRef = db.collection("projects").doc(projectId);
    const projectSnapshot = await projectRef.get();

    if (!projectSnapshot.exists) {
      return jsonError("PROJECT_NOT_FOUND", 404);
    }

    const project = projectSnapshot.data() || {};
    if (project.ownerId !== uid) {
      return jsonError("PROJECT_ACCESS_DENIED", 403);
    }

    if (project.isArchived === true) {
      return jsonError("PROJECT_NOT_FOUND", 404, "Archived projects cannot run new audits.");
    }

    const userSnapshot = await db.collection("users").doc(uid).get();
    const entitlements = getDefaultEntitlements(getEffectiveServerPlan(userSnapshot.data()));
    const monthKey = getCurrentMonthKey();
    const usageRef = db.collection("users").doc(uid).collection("usage").doc(monthKey);
    const usageSnapshot = await usageRef.get();
    const auditsUsed = Number(usageSnapshot.data()?.auditsUsed || 0);
    if (entitlements.monthlyAudits >= 0 && auditsUsed >= entitlements.monthlyAudits) {
      return jsonError("QUOTA_EXCEEDED", 403);
    }

    const auditUrl = websiteUrl || String(project.websiteUrl || "");
    const normalizedUrl = await assertSafePublicUrl(normalizeAuditUrl(auditUrl));
    const latestAuditAt = getTimestampMs(project.latestAuditAt);
    const latestStatus = String(project.latestAuditStatus || "");

    if (latestStatus === "Running" || Date.now() - latestAuditAt < cooldownMs) {
      return jsonError("COOLDOWN_ACTIVE", 429);
    }

    const auditRef = projectRef.collection("audits").doc();
    const auditId = auditRef.id;
    const now = FieldValue.serverTimestamp();

    await auditRef.set({
      id: auditId,
      projectId,
      ownerId: uid,
      websiteUrl: auditUrl,
      normalizedUrl,
      status: "Running",
      auditScore: 0,
      auditLevel: getAuditLevel(0),
      startedAt: now,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
      summary: "LaunchForge is scanning public launch signals.",
      checks: {},
      issues: [],
      recommendations: [],
      technical: {
        finalUrl: normalizedUrl,
        httpStatus: 0,
        contentType: "",
        responseTimeMs: 0,
        redirects: [],
        checkedLinksCount: 0,
        brokenLinksCount: 0,
        brokenLinks: [],
        titleText: "",
        metaDescriptionLength: 0,
        openGraphTagsFound: [],
        twitterCardFound: false,
        robotsStatus: 0,
        sitemapStatus: 0,
        imageAltCoverage: 0,
        scannedAt: new Date().toISOString(),
        userAgent: "LaunchForgeAuditBot/1.0"
      },
      errorMessage: ""
    });

    await projectRef.set(
      {
        latestAuditId: auditId,
        latestAuditScore: 0,
        latestAuditLevel: getAuditLevel(0),
        latestAuditAt: FieldValue.serverTimestamp(),
        latestAuditStatus: "Running",
        latestAuditCriticalIssues: 0,
        latestAuditUrl: normalizedUrl,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    try {
      await usageRef.set(
        {
          userId: uid,
          monthKey,
          auditsUsed: FieldValue.increment(1),
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      logServerEvent("audit", "info", "Website audit started.", {
        uid,
        projectId,
        auditId,
        normalizedUrl
      });

      const result = await runWebsiteAudit(normalizedUrl);
      const criticalIssues = result.issues.filter(
        (issue) => issue.severity === "Critical" || issue.severity === "High"
      ).length;

      await auditRef.set(
        {
          status: "Completed",
          auditScore: result.auditScore,
          auditLevel: result.auditLevel,
          completedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          summary: result.summary,
          checks: result.checks,
          issues: result.issues,
          recommendations: result.recommendations,
          technical: result.technical,
          errorMessage: ""
        },
        { merge: true }
      );

      await projectRef.set(
        {
          latestAuditId: auditId,
          latestAuditScore: result.auditScore,
          latestAuditLevel: result.auditLevel,
          latestAuditAt: FieldValue.serverTimestamp(),
          latestAuditStatus: "Completed",
          latestAuditCriticalIssues: criticalIssues,
          latestAuditUrl: result.finalUrl,
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      return NextResponse.json({
        ok: true,
        auditId,
        status: "Completed",
        auditScore: result.auditScore,
        auditLevel: result.auditLevel
      });
    } catch (auditError) {
      logServerError("audit", "Website audit run failed after start.", auditError, {
        uid,
        projectId,
        auditId,
        normalizedUrl
      });
      const message = safeErrorMessage(auditError);
      const failed = createFailedAuditResult(message, normalizedUrl);

      await auditRef.set(
        {
          status: "Failed",
          auditScore: failed.auditScore,
          auditLevel: failed.auditLevel,
          completedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          summary: failed.summary,
          checks: failed.checks,
          issues: failed.issues,
          recommendations: failed.recommendations,
          technical: failed.technical,
          errorMessage: message
        },
        { merge: true }
      );

      await projectRef.set(
        {
          latestAuditId: auditId,
          latestAuditScore: failed.auditScore,
          latestAuditLevel: failed.auditLevel,
          latestAuditAt: FieldValue.serverTimestamp(),
          latestAuditStatus: "Failed",
          latestAuditCriticalIssues: failed.issues.length,
          latestAuditUrl: normalizedUrl,
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      return NextResponse.json({
        ok: true,
        auditId,
        status: "Failed",
        auditScore: failed.auditScore,
        auditLevel: failed.auditLevel,
        errorMessage: message
      });
    }
  } catch (error) {
    logServerError("audit", "Website audit request failed.", error, { uid });
    if (error instanceof AuditApiError) {
      return jsonError(error.code, error.status, error.message);
    }

    const errorCode = inferAuditErrorCode(error);
    const status = errorCode === "ADMIN_NOT_CONFIGURED" ? 500 : errorCode === "INVALID_URL" || errorCode === "UNSAFE_URL_BLOCKED" ? 400 : 500;
    return jsonError(errorCode, status, safeErrorMessage(error));
  }
}
