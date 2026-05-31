import Link from "next/link";
import { ArrowRight, Globe2 } from "lucide-react";
import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { AuditProjectSummary } from "@/hooks/use-audit-summaries";
import type { LaunchProject } from "@/types/project";

export function AuditProjectCard({
  project,
  summary
}: {
  project: LaunchProject;
  summary: AuditProjectSummary;
}) {
  return (
    <Card className="p-6 hover:-translate-y-1 hover:bg-white/72">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge variant="soft">{project.projectType}</Badge>
            <Badge variant={project.websiteUrl ? "gold" : "outline"}>{project.websiteUrl ? "URL saved" : "No URL"}</Badge>
          </div>
          <h2 className="mt-4 truncate font-display text-3xl font-semibold text-[var(--foreground)]">
            {project.projectName}
          </h2>
          <p className="mt-2 break-words text-sm leading-6 text-[var(--muted)]">
            {summary.url || "Add a website URL before running an audit."}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">Audit</p>
          <p className="font-display text-3xl font-semibold text-[var(--foreground)]">
            {summary.hasAudit ? `${summary.score}%` : "--"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <AuditStatusBadge status={summary.status} />
        <AuditLevelBadge level={summary.level} />
        <Badge variant={summary.criticalIssues > 0 ? "dark" : "soft"}>
          {summary.criticalIssues} critical issues
        </Badge>
      </div>

      <div className="mt-5 h-2 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${summary.hasAudit ? summary.score : 0}%` }} />
      </div>

      <p className="mt-4 text-xs text-[var(--muted)]">
        Last audited {formatFirestoreDate(summary.auditedAt, "not yet")}
      </p>

      <Link
        href={`/dashboard/projects/${project.id}/audit`}
        className="premium-focus mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
      >
        <Globe2 className="h-4 w-4" aria-hidden="true" />
        Open Website Audit
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
