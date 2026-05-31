import { Timestamp, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";
import {
  auditCheckLabels,
  auditCheckStatuses,
  auditLevels,
  auditSeverities,
  auditStatuses,
  checkWeights,
  type AuditCheck,
  type AuditCheckKey,
  type AuditIssue,
  type AuditLevel,
  type AuditRecommendation,
  type AuditSeverity,
  type AuditStatus,
  type AuditTechnical,
  type WebsiteAudit
} from "./types";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeStatus(value: unknown): AuditStatus {
  return auditStatuses.includes(value as AuditStatus) ? (value as AuditStatus) : "Failed";
}

function safeLevel(value: unknown): AuditLevel {
  return auditLevels.includes(value as AuditLevel) ? (value as AuditLevel) : "Poor";
}

function safeSeverity(value: unknown): AuditSeverity {
  return auditSeverities.includes(value as AuditSeverity) ? (value as AuditSeverity) : "Info";
}

function normalizeCheck(key: AuditCheckKey, value: unknown): AuditCheck {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const status = auditCheckStatuses.includes(data.status as AuditCheck["status"])
    ? (data.status as AuditCheck["status"])
    : "Unknown";

  return {
    key,
    label: String(data.label || auditCheckLabels[key]),
    status,
    score: Number(data.score || 0),
    maxScore: Number(data.maxScore || checkWeights[key]),
    severity: safeSeverity(data.severity),
    message: String(data.message || ""),
    details: String(data.details || ""),
    evidence: Array.isArray(data.evidence) ? data.evidence.map(String).slice(0, 12) : []
  };
}

function normalizeChecks(value: unknown): Record<AuditCheckKey, AuditCheck> {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    Object.keys(checkWeights).map((key) => [
      key,
      normalizeCheck(key as AuditCheckKey, data[key])
    ])
  ) as Record<AuditCheckKey, AuditCheck>;
}

function normalizeIssues(value: unknown): AuditIssue[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).map((issue, index) => {
    const data = typeof issue === "object" && issue !== null ? (issue as Record<string, unknown>) : {};
    return {
      id: String(data.id || `issue-${index}`),
      title: String(data.title || "Audit issue"),
      description: String(data.description || ""),
      severity: safeSeverity(data.severity),
      category: String(data.category || "Audit"),
      relatedCheckKey: String(data.relatedCheckKey || "reachable") as AuditCheckKey
    };
  });
}

function normalizeRecommendations(value: unknown): AuditRecommendation[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).map((recommendation, index) => {
    const data =
      typeof recommendation === "object" && recommendation !== null
        ? (recommendation as Record<string, unknown>)
        : {};
    return {
      id: String(data.id || `recommendation-${index}`),
      title: String(data.title || "Audit recommendation"),
      description: String(data.description || ""),
      priority: Number(data.priority || index + 1),
      category: String(data.category || "Audit"),
      actionLabel: String(data.actionLabel || "Review")
    };
  });
}

function normalizeTechnical(value: unknown): AuditTechnical {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    finalUrl: String(data.finalUrl || ""),
    httpStatus: Number(data.httpStatus || 0),
    contentType: String(data.contentType || ""),
    responseTimeMs: Number(data.responseTimeMs || 0),
    redirects: Array.isArray(data.redirects) ? data.redirects.map(String).slice(0, 8) : [],
    checkedLinksCount: Number(data.checkedLinksCount || 0),
    brokenLinksCount: Number(data.brokenLinksCount || 0),
    brokenLinks: Array.isArray(data.brokenLinks) ? data.brokenLinks.map(String).slice(0, 5) : [],
    titleText: String(data.titleText || ""),
    metaDescriptionLength: Number(data.metaDescriptionLength || 0),
    openGraphTagsFound: Array.isArray(data.openGraphTagsFound) ? data.openGraphTagsFound.map(String).slice(0, 8) : [],
    twitterCardFound: Boolean(data.twitterCardFound),
    robotsStatus: Number(data.robotsStatus || 0),
    sitemapStatus: Number(data.sitemapStatus || 0),
    imageAltCoverage: Number(data.imageAltCoverage || 0),
    scannedAt: String(data.scannedAt || ""),
    userAgent: String(data.userAgent || "")
  };
}

export function normalizeWebsiteAudit(
  snapshot: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }
): WebsiteAudit {
  const data = snapshot.data();

  return {
    id: String(data.id || snapshot.id),
    projectId: String(data.projectId || ""),
    ownerId: String(data.ownerId || ""),
    websiteUrl: String(data.websiteUrl || ""),
    normalizedUrl: String(data.normalizedUrl || ""),
    status: safeStatus(data.status),
    auditScore: Number(data.auditScore || 0),
    auditLevel: safeLevel(data.auditLevel),
    startedAt: timestampOrNull(data.startedAt),
    completedAt: timestampOrNull(data.completedAt),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    summary: String(data.summary || ""),
    checks: normalizeChecks(data.checks),
    issues: normalizeIssues(data.issues),
    recommendations: normalizeRecommendations(data.recommendations),
    technical: normalizeTechnical(data.technical),
    errorMessage: String(data.errorMessage || "")
  };
}
