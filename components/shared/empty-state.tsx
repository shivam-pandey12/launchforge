import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { routes } from "@/lib/constants";

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <Card className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">{title}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">{description}</p>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {ctaLabel && ctaHref ? (
          <Link href={ctaHref} className={buttonVariants({ variant: "primary", size: "lg" })}>
            {ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
        <Link href={routes.help} className={buttonVariants({ variant: "secondary", size: "lg" })}>
          Open help center
        </Link>
      </div>
    </Card>
  );
}
