import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { routes } from "@/lib/constants";

export function UpgradePrompt({
  message,
  compact = false
}: {
  message: string;
  compact?: boolean;
}) {
  return (
    <Alert variant="warning" className={compact ? "items-center" : undefined}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {message}
          {!compact ? (
            <span className="mt-1 block text-xs leading-5 opacity-85">
              Saved work is never deleted if your plan expires or changes; limits only affect new usage.
            </span>
          ) : null}
        </span>
        <Link
          href={routes.billing}
          className="premium-focus inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_12px_28px_rgba(155,113,48,0.14)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
        >
          <Crown className="h-4 w-4" aria-hidden="true" />
          Upgrade
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </Alert>
  );
}
