import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Checkbox({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        "premium-focus h-4 w-4 rounded border-[var(--border)] accent-[var(--gold-deep)]",
        className
      )}
      {...props}
    />
  );
});
