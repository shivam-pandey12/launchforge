import {
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot
} from "firebase/firestore";
import { auditLevels, auditStatuses, type AuditLevel, type AuditStatus } from "@/lib/audits/types";
import { projectStatuses, projectTypes } from "@/lib/constants";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { generatePublicSlug } from "@/lib/slug";
import type { ProjectFormValues } from "@/lib/validation";
import type { LaunchProject, ProjectStatus, ProjectType } from "@/types/project";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeProjectType(value: unknown): ProjectType {
  return projectTypes.includes(value as ProjectType) ? (value as ProjectType) : "Other";
}

function safeProjectStatus(value: unknown): ProjectStatus {
  return projectStatuses.includes(value as ProjectStatus) ? (value as ProjectStatus) : "Idea";
}

function safeAuditLevel(value: unknown): AuditLevel {
  return auditLevels.includes(value as AuditLevel) ? (value as AuditLevel) : "Poor";
}

function safeAuditStatus(value: unknown): AuditStatus | "" {
  return auditStatuses.includes(value as AuditStatus) ? (value as AuditStatus) : "";
}

export function normalizeProject(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): LaunchProject {
  const data = snapshot.data();

  return {
    id: String(data.id || snapshot.id),
    ownerId: String(data.ownerId || ""),
    workspaceId: String(data.workspaceId || ""),
    projectAccessMode: data.projectAccessMode === "owner_only" ? "owner_only" : "workspace",
    collaborators: Array.isArray(data.collaborators) ? data.collaborators.map(String).slice(0, 50) : [],
    lastCollaborationAt: timestampOrNull(data.lastCollaborationAt),
    requiresApprovalBeforePublish: Boolean(data.requiresApprovalBeforePublish),
    projectName: String(data.projectName || "Untitled project"),
    projectType: safeProjectType(data.projectType),
    tagline: String(data.tagline || ""),
    description: String(data.description || ""),
    websiteUrl: String(data.websiteUrl || ""),
    launchDate: String(data.launchDate || ""),
    audience: String(data.audience || ""),
    status: safeProjectStatus(data.status),
    logoUrl: String(data.logoUrl || ""),
    brandColors: Array.isArray(data.brandColors) ? data.brandColors.map(String) : [],
    socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks.map(String) : [],
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    archivedAt: timestampOrNull(data.archivedAt),
    isArchived: Boolean(data.isArchived),
    publicSlug: String(data.publicSlug || ""),
    launchReadinessScore: Number(data.launchReadinessScore || 0),
    checklistCompletedCount: Number(data.checklistCompletedCount || 0),
    checklistTotalCount: Number(data.checklistTotalCount || 0),
    checklistRequiredTotal: Number(data.checklistRequiredTotal || 0),
    checklistRequiredCompleted: Number(data.checklistRequiredCompleted || 0),
    checklistCriticalMissingCount: Number(data.checklistCriticalMissingCount || 0),
    checklistLastUpdatedAt: timestampOrNull(data.checklistLastUpdatedAt),
    latestAuditId: String(data.latestAuditId || ""),
    latestAuditScore: Number(data.latestAuditScore || 0),
    latestAuditLevel: safeAuditLevel(data.latestAuditLevel),
    latestAuditAt: timestampOrNull(data.latestAuditAt),
    latestAuditStatus: safeAuditStatus(data.latestAuditStatus),
    latestAuditCriticalIssues: Number(data.latestAuditCriticalIssues || 0),
    latestAuditUrl: String(data.latestAuditUrl || ""),
    demoProject: Boolean(data.demoProject),
    createdFromDemo: Boolean(data.createdFromDemo)
  };
}

export function sortProjectsNewestFirst(projects: LaunchProject[]) {
  return [...projects].sort((a, b) => {
    const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export async function createProject(ownerId: string, values: ProjectFormValues, workspaceId = "") {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const projectRef = doc(collection(db, "projects"));
  const projectId = projectRef.id;
  const status = values.status === "Archived" ? "Idea" : values.status;

  await setDoc(projectRef, {
    id: projectId,
    ownerId,
    workspaceId,
    projectAccessMode: "workspace",
    collaborators: [],
    lastCollaborationAt: null,
    requiresApprovalBeforePublish: false,
    projectName: values.projectName,
    projectType: values.projectType,
    tagline: values.tagline || "",
    description: values.description || "",
    websiteUrl: values.websiteUrl || "",
    launchDate: values.launchDate || "",
    audience: values.audience || "",
    status,
    logoUrl: "",
    brandColors: [],
    socialLinks: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    archivedAt: null,
    isArchived: false,
    publicSlug: generatePublicSlug(values.projectName),
    launchReadinessScore: 0,
    checklistCompletedCount: 0,
    checklistTotalCount: 0,
    checklistRequiredTotal: 0,
    checklistRequiredCompleted: 0,
    checklistCriticalMissingCount: 0,
    checklistLastUpdatedAt: null,
    latestAuditId: "",
    latestAuditScore: 0,
    latestAuditLevel: "Poor",
    latestAuditAt: null,
    latestAuditStatus: "",
    latestAuditCriticalIssues: 0,
    latestAuditUrl: "",
    demoProject: false,
    createdFromDemo: false
  });

  await setDoc(
    doc(db, "users", ownerId),
    {
      projectCount: increment(1),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return projectId;
}

export async function updateProject(
  projectId: string,
  ownerId: string,
  values: ProjectFormValues
) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const existing = await getProjectById(projectId, ownerId);
  if (!existing) {
    throw new Error("This project could not be found.");
  }

  await updateDoc(doc(db, "projects", projectId), {
    projectName: values.projectName,
    projectType: values.projectType,
    tagline: values.tagline || "",
    description: values.description || "",
    websiteUrl: values.websiteUrl || "",
    launchDate: values.launchDate || "",
    audience: values.audience || "",
    status: values.status,
    updatedAt: serverTimestamp()
  });
}

export async function archiveProject(projectId: string, ownerId: string) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const existing = await getProjectById(projectId, ownerId);
  if (!existing) {
    throw new Error("This project could not be found.");
  }

  await updateDoc(doc(db, "projects", projectId), {
    isArchived: true,
    status: "Archived",
    archivedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  await setDoc(
    doc(db, "users", ownerId),
    {
      projectCount: increment(-1),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function getProjectById(projectId: string, ownerId: string) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const snapshot = await getDoc(doc(db, "projects", projectId));
  if (!snapshot.exists()) {
    return null;
  }

  const project = normalizeProject({
    id: snapshot.id,
    data: () => snapshot.data()
  });

  return project.ownerId === ownerId ? project : null;
}
