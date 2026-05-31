import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AuditIssue } from "@/lib/audits/types";

export function AuditIssuesList({ issues }: { issues: AuditIssue[] }) {
  if (issues.length === 0) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="No audit issues found"
        description="The latest scan did not find public website blockers in the supported checks."
      />
    );
  }

  return (
    <Card className="p-6">
      <Badge variant="gold">Issues</Badge>
      <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">What needs attention</h2>
      <div className="mt-5 grid gap-3">
        {issues.map((issue) => (
          <div key={issue.id} className="rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(255,248,236,0.72)] p-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant={issue.severity === "Critical" || issue.severity === "High" ? "dark" : "soft"}>{issue.severity}</Badge>
              <Badge variant="outline">{issue.category}</Badge>
            </div>
            <p className="mt-3 font-semibold text-[var(--foreground)]">{issue.title}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{issue.description}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
