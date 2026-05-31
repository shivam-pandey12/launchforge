import { AlertCircle, CheckCircle2, CircleHelp, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AuditCheck } from "@/lib/audits/types";

const statusIcon = {
  Pass: CheckCircle2,
  Warning: TriangleAlert,
  Fail: AlertCircle,
  Unknown: CircleHelp
};

export function AuditCheckCard({ check }: { check: AuditCheck }) {
  const Icon = statusIcon[check.status];
  const badgeVariant = check.status === "Pass" ? "gold" : check.status === "Unknown" ? "outline" : "dark";

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge variant={badgeVariant}>{check.status}</Badge>
            {check.maxScore > 0 ? <Badge variant="soft">{check.score}/{check.maxScore} pts</Badge> : null}
          </div>
          <h3 className="mt-3 font-semibold text-[var(--foreground)]">{check.label}</h3>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{check.message}</p>
          {check.details ? (
            <p className="mt-2 break-words text-xs leading-5 text-[var(--muted)]">{check.details}</p>
          ) : null}
          {check.evidence?.length ? (
            <ul className="mt-3 grid gap-1 rounded-2xl border border-[var(--border)] bg-white/45 p-3 text-xs leading-5 text-[var(--muted)]">
              {check.evidence.map((item) => (
                <li key={item} className="break-words">{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.22)] text-[var(--gold-deep)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}
