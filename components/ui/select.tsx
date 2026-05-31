import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "premium-focus h-12 w-full rounded-2xl border border-[var(--border)] bg-white/62 px-4 text-sm text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition hover:bg-white/78",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
