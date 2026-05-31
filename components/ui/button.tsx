import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "dark" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-[var(--gold-soft)] text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] hover:bg-[#e8cd86] hover:text-[#11100d]",
  secondary:
    "border-[rgba(42,33,22,0.16)] bg-white/58 text-[#161412] shadow-[0_12px_30px_rgba(42,33,22,0.06)] hover:bg-white/82 hover:text-[#11100d]",
  ghost:
    "border-transparent bg-transparent text-[var(--muted)] hover:bg-[rgba(42,33,22,0.06)] hover:text-[#161412]",
  dark:
    "border-[rgba(185,155,85,0.28)] bg-[var(--gold-soft)] text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] hover:bg-[#e8cd86] hover:text-[#11100d]",
  danger:
    "border-[rgba(159,63,50,0.25)] bg-[rgba(159,63,50,0.08)] text-[var(--danger)] hover:bg-[rgba(159,63,50,0.12)]"
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  icon: "h-10 w-10 p-0"
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "premium-focus inline-flex items-center justify-center gap-2 rounded-full border font-semibold transition duration-200 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
