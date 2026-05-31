import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "premium-focus h-12 w-full rounded-2xl border border-[var(--border)] bg-white/62 px-4 text-sm text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition placeholder:text-[var(--muted-soft)] hover:bg-white/78",
        className
      )}
      {...props}
    />
  );
});
