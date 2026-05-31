import { Globe2, ShieldCheck } from "lucide-react";
import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { WebsiteAudit } from "@/lib/audits/types";
import type { LaunchProject } from "@/types/project";

export function AuditScoreCard({
  audit,
  project
}: {
  audit: WebsiteAudit | null;
  project: LaunchProject;
}) {
  const score = audit?.auditScore ?? project.latestAuditScore;
  const level = audit?.auditLevel ?? project.latestAuditLevel;
  const status = audit?.status ?? project.latestAuditStatus;
  const issueCount = audit?.issues.filter((issue) => issue.severity === "Critical" || issue.severity === "High").length ?? project.latestAuditCriticalIssues;

  return (
    <Card className="overflow-hidden border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.94)] p-0 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
      <div className="relative p-7">
        <div className="absolute inset-0 opacity-[0.28] [background-image:linear-gradient(rgba(185,155,85,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(185,155,85,0.16)_1px,transparent_1px)] [background-size:34px_34px]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">Auto Website Audit</Badge>
              <AuditStatusBadge status={status} />
              <AuditLevelBadge level={level} />
            </div>
            <h2 className="mt-5 font-display text-5xl font-semibold text-[var(--foreground)]">
              {score}/100
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              {audit?.summary ||
                "Run an automated public website audit to check launch signals. This score is separate from manual Launch Radar readiness."}
            </p>
          </div>
          <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/52 p-5">
            <Globe2 className="h-6 w-6 text-[var(--gold-deep)]" aria-hidden="true" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Critical issues
            </p>
            <p className="mt-1 font-display text-4xl font-semibold text-[var(--foreground)]">{issueCount}</p>
            <p className="mt-2 max-w-xs break-words text-xs text-[var(--muted)]">
              Last audit: {formatFirestoreDate(audit?.completedAt || project.latestAuditAt, "Not run yet")}
            </p>
          </div>
        </div>
        <div className="relative mt-7 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
          <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.min(score, 100)}%` }} />
        </div>
        <div className="relative mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          Manual checklist items are not auto-completed by audits.
        </div>
      </div>
    </Card>
  );
}
