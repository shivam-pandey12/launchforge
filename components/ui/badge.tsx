import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "gold" | "dark" | "soft" | "outline";

const variants: Record<BadgeVariant, string> = {
  gold: "border-[rgba(199,156,69,0.28)] bg-[rgba(236,215,163,0.5)] text-[var(--gold-deep)]",
  dark: "border-[rgba(185,155,85,0.28)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]",
  soft: "border-[var(--border)] bg-white/45 text-[var(--muted)]",
  outline: "border-[rgba(42,33,22,0.16)] bg-transparent text-[var(--foreground)]"
};

export function Badge({
  className,
  variant = "gold",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em]",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
