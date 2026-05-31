import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "premium-focus min-h-36 w-full resize-y rounded-2xl border border-[var(--border)] bg-white/62 px-4 py-3 text-sm text-[var(--foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition placeholder:text-[var(--muted-soft)] hover:bg-white/78",
        className
      )}
      {...props}
    />
  );
});
