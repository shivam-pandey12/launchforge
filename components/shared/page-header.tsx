import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref,
  className
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-[1.6rem] border border-[var(--border)] bg-white/45 p-5 shadow-[0_20px_70px_rgba(42,33,22,0.07)] sm:p-7 lg:flex-row lg:items-end lg:justify-between",
        className
      )}
    >
      <div className="max-w-3xl space-y-3">
        {eyebrow ? <Badge variant="soft">{eyebrow}</Badge> : null}
        <h1 className="font-display text-4xl font-semibold leading-tight text-[var(--foreground)] sm:text-5xl">
          {title}
        </h1>
        {description ? <p className="text-base leading-7 text-[var(--muted)]">{description}</p> : null}
      </div>
      {ctaLabel && ctaHref ? (
        <Link href={ctaHref} className={buttonVariants({ variant: "dark", size: "lg" })}>
          {ctaLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
