import { Palette } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { BrandCompletionLevel } from "@/lib/brand-vault/types";

export function BrandCompletionCard({
  score,
  level
}: {
  score: number;
  level: BrandCompletionLevel;
}) {
  return (
    <Card className="border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.92)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">
            Brand completion
          </p>
          <div className="mt-4 flex items-end gap-2">
            <span className="font-display text-6xl font-semibold leading-none text-[var(--foreground)]">
              {score}
            </span>
            <span className="pb-2 text-sm font-semibold text-[var(--muted)]">/100</span>
          </div>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
          <Palette className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-5 h-3 rounded-full bg-[rgba(42,33,22,0.08)]">
        <div
          className="h-full rounded-full bg-[var(--gold)] transition-all duration-300"
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="mt-5">
        <Badge variant="gold">{level}</Badge>
      </div>
    </Card>
  );
}

