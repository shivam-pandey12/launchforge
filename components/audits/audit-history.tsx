import { AuditLevelBadge, AuditStatusBadge } from "@/components/audits/audit-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { WebsiteAudit } from "@/lib/audits/types";

export function AuditHistory({ audits }: { audits: WebsiteAudit[] }) {
  return (
    <Card className="p-6">
      <Badge variant="soft">Audit history</Badge>
      <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Previous scans</h2>
      {audits.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
          Run your first audit to build a website scan history.
        </p>
      ) : (
        <div className="mt-5 grid gap-3">
          {audits.map((audit) => (
            <div key={audit.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="break-words font-semibold text-[var(--foreground)]">{audit.normalizedUrl}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {formatFirestoreDate(audit.completedAt || audit.startedAt || audit.createdAt, "Recently")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <AuditStatusBadge status={audit.status} />
                  <AuditLevelBadge level={audit.auditLevel} />
                  <Badge variant="gold">{audit.auditScore}/100</Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
