import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";

export function LoadingState({
  title = "Preparing LaunchForge",
  description = "Loading your premium launch workspace."
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4">
      <Card className="max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)]">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-semibold text-[var(--foreground)]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
      </Card>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-panel animate-pulse rounded-[1.35rem] p-5">
      <div className="h-4 w-24 rounded-full bg-[rgba(42,33,22,0.1)]" />
      <div className="mt-5 h-8 w-2/3 rounded-full bg-[rgba(42,33,22,0.08)]" />
      <div className="mt-4 h-3 w-full rounded-full bg-[rgba(42,33,22,0.08)]" />
      <div className="mt-2 h-3 w-4/5 rounded-full bg-[rgba(42,33,22,0.08)]" />
    </div>
  );
}
