import type { AuditCheck, AuditLevel } from "./types";

export function getAuditLevel(score: number): AuditLevel {
  if (score <= 30) return "Poor";
  if (score <= 55) return "Needs Work";
  if (score <= 75) return "Decent";
  if (score <= 90) return "Strong";
  return "Excellent";
}

export function calculateAuditScore(checks: AuditCheck[]) {
  const total = checks.reduce((sum, check) => sum + check.maxScore, 0);
  const score = checks.reduce((sum, check) => sum + check.score, 0);
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

export function getAuditSummary(score: number, criticalIssues: number) {
  if (criticalIssues > 0) {
    return "Critical website blockers were found. Fix the highest severity items before public launch.";
  }

  if (score >= 91) {
    return "This website has excellent automated launch signals. Manual review is still recommended before launch.";
  }

  if (score >= 76) {
    return "This website has strong automated launch signals with a few polish opportunities.";
  }

  if (score >= 56) {
    return "This website has a decent foundation, but several public launch signals need work.";
  }

  return "This website needs important launch readiness fixes before public promotion.";
}
