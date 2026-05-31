import type { HTMLAttributes } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertVariant = "success" | "error" | "warning" | "info";

const variants: Record<AlertVariant, string> = {
  success: "border-[rgba(95,127,70,0.28)] bg-[rgba(95,127,70,0.1)] text-[#36552a]",
  error: "border-[rgba(159,63,50,0.28)] bg-[rgba(159,63,50,0.08)] text-[var(--danger)]",
  warning: "border-[rgba(199,156,69,0.3)] bg-[rgba(236,215,163,0.24)] text-[var(--gold-deep)]",
  info: "border-[var(--border)] bg-white/48 text-[var(--muted)]"
};

const icons = {
  success: CircleCheck,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info
};

export function Alert({
  variant = "info",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: AlertVariant }) {
  const Icon = icons[variant];

  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl border px-4 py-3 text-sm leading-6",
        variants[variant],
        className
      )}
      role={variant === "error" ? "alert" : "status"}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
