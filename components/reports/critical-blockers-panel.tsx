import Link from "next/link";
import { CircleAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ChecklistItem } from "@/lib/checklists/types";

export function CriticalBlockersPanel({
  items,
  projectId
}: {
  items: ChecklistItem[];
  projectId: string;
}) {
  return (
    <Card className="report-print-card p-6">
      <div className="flex items-center gap-3">
        {items.length > 0 ? (
          <CircleAlert className="h-5 w-5 text-[#8b5f18]" aria-hidden="true" />
        ) : (
          <ShieldCheck className="h-5 w-5 text-[var(--success)]" aria-hidden="true" />
        )}
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
          Critical blockers
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-[rgba(95,127,70,0.18)] bg-[rgba(95,127,70,0.08)] p-5">
          <p className="font-semibold text-[var(--foreground)]">No critical blockers right now.</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Keep reviewing required and launch-day items, but the critical path is clear.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {items.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              href={`/dashboard/projects/${projectId}/launch-radar`}
              className="premium-focus rounded-2xl border border-[rgba(185,130,48,0.24)] bg-[rgba(236,187,102,0.12)] p-4 transition hover:bg-[rgba(236,187,102,0.18)]"
            >
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-[rgba(185,130,48,0.3)] bg-[rgba(236,187,102,0.16)] text-[#7a4b12]">
                  Critical
                </Badge>
                <Badge variant="soft">{item.category}</Badge>
                <Badge variant="outline">{item.points} pts</Badge>
              </div>
              <p className="mt-3 font-semibold text-[var(--foreground)]">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
