import { CircleAlert, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ChecklistItem } from "@/lib/checklists/types";

export function CriticalMissingCard({ items }: { items: ChecklistItem[] }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        {items.length > 0 ? (
          <CircleAlert className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
        ) : (
          <CircleCheck className="h-5 w-5 text-[var(--success)]" aria-hidden="true" />
        )}
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
          Critical before launch
        </h2>
      </div>
      {items.length > 0 ? (
        <div className="mt-5 grid gap-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.22)] p-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="gold">Critical</Badge>
                <Badge variant="soft">{item.category}</Badge>
              </div>
              <p className="mt-3 font-semibold text-[var(--foreground)]">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-[rgba(95,127,70,0.24)] bg-[rgba(95,127,70,0.08)] p-5">
          <p className="font-semibold text-[var(--foreground)]">Clean launch path — no critical blockers right now.</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Keep working through required items to move toward a polished launch.
          </p>
        </div>
      )}
    </Card>
  );
}
