import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { calculateChecklistStats } from "@/lib/checklists/scoring";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";
import { logServerError, logServerEvent } from "@/lib/server/logger";
import type { ChecklistItem } from "@/lib/checklists/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeError(error: unknown) {
  return error instanceof Error ? error.message : "Could not repair project stats.";
}

function timestampMillis(value: unknown) {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === "object" && "toMillis" in value && typeof value.toMillis === "function") {
    return Number(value.toMillis()) || 0;
  }
  return 0;
}

async function canRepairProject(uid: string, ownerId: string, db: ReturnType<typeof getAdminDb>) {
  if (uid === ownerId) return true;
  const userSnapshot = await db.collection("users").doc(uid).get();
  const role = userSnapshot.data()?.role;
  return role === "owner" || role === "admin";
}

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
    const { projectId } = await params;
    const db = getAdminDb();
    const projectRef = db.collection("projects").doc(projectId);
    const projectSnapshot = await projectRef.get();

    if (!projectSnapshot.exists) {
      return NextResponse.json({ ok: false, errorCode: "PROJECT_NOT_FOUND", errorMessage: "Project not found." }, { status: 404 });
    }

    const project = projectSnapshot.data() || {};
    const ownerId = String(project.ownerId || "");
    if (!(await canRepairProject(token.uid, ownerId, db))) {
      return NextResponse.json({ ok: false, errorCode: "PROJECT_ACCESS_DENIED", errorMessage: "You do not have access to repair this project." }, { status: 403 });
    }

    const checklistSnapshot = await projectRef.collection("checklistItems").get();
    const items = checklistSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as ChecklistItem[];
    const stats = calculateChecklistStats(items);

    const auditsSnapshot = await projectRef.collection("audits").get();
    const latestAudit = auditsSnapshot.docs
      .map((doc) => ({ id: doc.id, data: doc.data() }))
      .sort((a, b) => {
        const aTime = timestampMillis(a.data.completedAt) || timestampMillis(a.data.updatedAt) || timestampMillis(a.data.createdAt);
        const bTime = timestampMillis(b.data.completedAt) || timestampMillis(b.data.updatedAt) || timestampMillis(b.data.createdAt);
        return bTime - aTime;
      })[0];

    const auditFields = latestAudit
      ? {
          latestAuditId: latestAudit.id,
          latestAuditScore: Number(latestAudit.data.auditScore || 0),
          latestAuditLevel: String(latestAudit.data.auditLevel || "Poor"),
          latestAuditAt: latestAudit.data.completedAt || latestAudit.data.updatedAt || latestAudit.data.createdAt || FieldValue.serverTimestamp(),
          latestAuditStatus: String(latestAudit.data.status || ""),
          latestAuditCriticalIssues: Array.isArray(latestAudit.data.issues)
            ? latestAudit.data.issues.filter((issue) => issue?.severity === "Critical" || issue?.severity === "High").length
            : Number(latestAudit.data.latestAuditCriticalIssues || 0),
          latestAuditUrl: String(latestAudit.data.technical?.finalUrl || latestAudit.data.normalizedUrl || latestAudit.data.websiteUrl || "")
        }
      : {};

    await projectRef.set(
      {
        launchReadinessScore: stats.readinessScore,
        checklistCompletedCount: stats.completedCount,
        checklistTotalCount: stats.totalCount,
        checklistRequiredTotal: stats.requiredTotal,
        checklistRequiredCompleted: stats.requiredCompleted,
        checklistCriticalMissingCount: stats.criticalMissingCount,
        checklistLastUpdatedAt: FieldValue.serverTimestamp(),
        ...auditFields,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    await db.collection("adminLogs").add({
      actorUid: token.uid,
      actorEmail: token.email || "",
      actorRole: token.uid === ownerId ? "user" : "admin",
      action: "repair_project_stats",
      targetType: "project",
      targetId: projectId,
      targetUserId: ownerId,
      description: `Recomputed checklist stats and latest audit summary for ${String(project.projectName || projectId)}.`,
      metadata: {
        checklistItems: items.length,
        readinessScore: stats.readinessScore,
        latestAuditId: latestAudit?.id || ""
      },
      createdAt: FieldValue.serverTimestamp()
    });

    logServerEvent("admin", "info", "Project stats repaired.", {
      actorId: token.uid,
      projectId,
      checklistItems: items.length,
      readinessScore: stats.readinessScore,
      latestAuditId: latestAudit?.id || ""
    });

    return NextResponse.json({
      ok: true,
      data: {
        checklistItems: items.length,
        readinessScore: stats.readinessScore,
        latestAuditId: latestAudit?.id || ""
      }
    });
  } catch (error) {
    logServerError("admin", "Project stats repair failed.", error);
    const message = safeError(error);
    return NextResponse.json({ ok: false, errorCode: "REPAIR_FAILED", errorMessage: message }, { status: 400 });
  }
}
