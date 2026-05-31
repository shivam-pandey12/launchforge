import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { ActivityLog } from "@/lib/collaboration/types";

export function ActivityFeed({ items, title = "Recent activity" }: { items: ActivityLog[]; title?: string }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <Activity className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">{title}</h2>
      </div>
      <div className="mt-5 grid gap-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-6 text-sm text-[var(--muted)]">
            No collaboration activity yet.
          </div>
        ) : (
          items.slice(0, 8).map((item) => (
            <div key={item.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="soft">{item.action.replace(/_/g, " ")}</Badge>
                <span className="text-xs text-[var(--muted)]">{formatFirestoreDate(item.createdAt, "recently")}</span>
              </div>
              <p className="mt-2 font-semibold text-[var(--foreground)]">{item.description}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{item.actorName || item.actorEmail}</p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
