import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
}) {
  return (
    <Card className="group p-5 hover:-translate-y-1 hover:shadow-[0_26px_80px_rgba(42,33,22,0.12)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--muted)]">{label}</p>
          <p className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">
            {value}
          </p>
          {hint ? <p className="mt-2 text-xs text-[var(--muted)]">{hint}</p> : null}
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)] transition group-hover:scale-105">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}
