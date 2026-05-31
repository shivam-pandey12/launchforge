import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
  type Unsubscribe
} from "firebase/firestore";
import { missingFirebaseConfigError, mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchReadinessReport, ReportSnapshot } from "@/lib/reports/types";
import type { LaunchProject } from "@/types/project";

function safeString(value: unknown, fallback = "") {
  return String(value || fallback).trim();
}

function safeNumber(value: unknown) {
  const next = Number(value || 0);
  return Number.isFinite(next) ? Math.round(next) : 0;
}

export function normalizeReportSnapshot(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): ReportSnapshot {
  const data = snapshot.data();

  return {
    id: safeString(data.id, snapshot.id),
    projectId: safeString(data.projectId),
    ownerId: safeString(data.ownerId),
    createdBy: safeString(data.createdBy),
    projectName: safeString(data.projectName),
    projectType: safeString(data.projectType) as ReportSnapshot["projectType"],
    projectStatus: safeString(data.projectStatus) as ReportSnapshot["projectStatus"],
    overallScore: safeNumber(data.overallScore),
    riskLevel: safeString(data.riskLevel, "Medium Risk") as ReportSnapshot["riskLevel"],
    confidenceLabel: safeString(data.confidenceLabel, "Improving launch confidence") as ReportSnapshot["confidenceLabel"],
    requiredCompletionScore: safeNumber(data.requiredCompletionScore),
    criticalMissingCount: safeNumber(data.criticalMissingCount),
    completedCount: safeNumber(data.completedCount),
    totalCount: safeNumber(data.totalCount),
    auditScore: safeNumber(data.auditScore),
    auditStatus: safeString(data.auditStatus),
    auditLevel: safeString(data.auditLevel),
    auditCriticalIssues: safeNumber(data.auditCriticalIssues),
    strongestCategory: safeString(data.strongestCategory),
    weakestCategory: safeString(data.weakestCategory),
    topActionTitle: safeString(data.topActionTitle),
    topActionSeverity: safeString(data.topActionSeverity),
    summary: safeString(data.summary),
    createdAt: data.createdAt || null
  };
}

export function subscribeReportSnapshots({
  projectId,
  onNext,
  onError
}: {
  projectId: string;
  onNext: (snapshots: ReportSnapshot[]) => void;
  onError: (message: string) => void;
}): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    onError(missingFirebaseConfigError().message);
    return () => undefined;
  }

  const snapshotsQuery = query(
    collection(db, "projects", projectId, "reportSnapshots"),
    orderBy("createdAt", "desc"),
    limit(8)
  );

  return onSnapshot(
    snapshotsQuery,
    (snapshot) => onNext(snapshot.docs.map(normalizeReportSnapshot)),
    (error) => onError(mapFirebaseError(error))
  );
}

export async function saveReportSnapshot({
  project,
  report,
  createdBy
}: {
  project: LaunchProject;
  report: LaunchReadinessReport;
  createdBy: string;
}) {
  const db = getFirebaseDb();
  if (!db) throw missingFirebaseConfigError();

  const snapshotRef = doc(collection(db, "projects", project.id, "reportSnapshots"));
  const topAction = report.nextBestActions[0] || report.recommendedActions[0];

  await setDoc(snapshotRef, {
    id: snapshotRef.id,
    projectId: project.id,
    ownerId: project.ownerId,
    createdBy,
    projectName: report.projectName,
    projectType: report.projectType,
    projectStatus: report.projectStatus,
    overallScore: report.overallScore,
    riskLevel: report.riskLevel,
    confidenceLabel: report.confidenceLabel,
    requiredCompletionScore: report.requiredCompletionScore,
    criticalMissingCount: report.criticalMissingCount,
    completedCount: report.completedCount,
    totalCount: report.totalCount,
    auditScore: project.latestAuditId ? project.latestAuditScore : 0,
    auditStatus: project.latestAuditStatus || "",
    auditLevel: project.latestAuditLevel || "",
    auditCriticalIssues: project.latestAuditCriticalIssues || 0,
    strongestCategory: report.strongestCategories[0]?.category || "",
    weakestCategory: report.weakestCategories[0]?.category || "",
    topActionTitle: topAction?.title || "",
    topActionSeverity: topAction?.severity || "",
    summary: report.summary,
    createdAt: serverTimestamp()
  });

  return snapshotRef.id;
}
