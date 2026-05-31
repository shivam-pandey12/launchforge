"use client";

import { useMemo } from "react";
import type { AuditLevel, AuditStatus } from "@/lib/audits/types";
import type { LaunchProject } from "@/types/project";

export type AuditProjectSummary = {
  projectId: string;
  auditId: string;
  score: number;
  level: AuditLevel;
  status: AuditStatus | "";
  criticalIssues: number;
  url: string;
  auditedAt: LaunchProject["latestAuditAt"];
  hasAudit: boolean;
};

export type AuditSummariesByProject = Record<string, AuditProjectSummary>;

export const auditLevelRank: Record<AuditLevel, number> = {
  Poor: 1,
  "Needs Work": 2,
  Decent: 3,
  Strong: 4,
  Excellent: 5
};

export function getProjectAuditSummary(project: LaunchProject): AuditProjectSummary {
  return {
    projectId: project.id,
    auditId: project.latestAuditId,
    score: project.latestAuditScore,
    level: project.latestAuditLevel,
    status: project.latestAuditStatus,
    criticalIssues: project.latestAuditCriticalIssues,
    url: project.latestAuditUrl || project.websiteUrl,
    auditedAt: project.latestAuditAt,
    hasAudit: Boolean(project.latestAuditId)
  };
}

export function sortProjectsByAuditAttention(projects: LaunchProject[]) {
  return [...projects].sort((a, b) => {
    const aSummary = getProjectAuditSummary(a);
    const bSummary = getProjectAuditSummary(b);

    if (aSummary.hasAudit !== bSummary.hasAudit) {
      return aSummary.hasAudit ? -1 : 1;
    }

    if (aSummary.criticalIssues !== bSummary.criticalIssues) {
      return bSummary.criticalIssues - aSummary.criticalIssues;
    }

    if (auditLevelRank[aSummary.level] !== auditLevelRank[bSummary.level]) {
      return auditLevelRank[aSummary.level] - auditLevelRank[bSummary.level];
    }

    return aSummary.score - bSummary.score;
  });
}

export function useAuditSummaries(projects: LaunchProject[]) {
  return useMemo(() => {
    const summaries = Object.fromEntries(
      projects.map((project) => [project.id, getProjectAuditSummary(project)])
    ) as AuditSummariesByProject;
    const auditedProjects = projects.filter((project) => Boolean(project.latestAuditId));
    const completedAudits = auditedProjects.filter((project) => project.latestAuditStatus === "Completed");
    const failedAudits = auditedProjects.filter((project) => project.latestAuditStatus === "Failed");
    const averageScore =
      completedAudits.length > 0
        ? Math.round(
            completedAudits.reduce((total, project) => total + project.latestAuditScore, 0) /
              completedAudits.length
          )
        : 0;
    const criticalIssues = projects.reduce(
      (total, project) => total + project.latestAuditCriticalIssues,
      0
    );

    return {
      summaries,
      auditedCount: auditedProjects.length,
      completedCount: completedAudits.length,
      failedCount: failedAudits.length,
      averageScore,
      criticalIssues
    };
  }, [projects]);
}
