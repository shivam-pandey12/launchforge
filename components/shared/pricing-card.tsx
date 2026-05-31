"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getEffectivePlan } from "@/lib/billing/plans";
import { routes } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function PricingCard({
  tier
}: {
  tier: {
    name: string;
    price: string;
    description: string;
    features: string[];
    cta: string;
    highlighted: boolean;
  };
}) {
  const { user, profile, loading } = useAuth();
  const tierPlan = tier.name.toLowerCase() as "free" | "pro" | "studio";
  const currentPlan = getEffectivePlan(profile);
  const isCurrent = user ? currentPlan === tierPlan : false;
  const ctaHref = user ? routes.billing : tier.name === "Studio" ? routes.contact : routes.signup;
  const ctaLabel = loading
    ? "Checking session..."
    : user
      ? isCurrent
        ? "Current plan"
        : "Manage billing"
      : tier.cta;

  return (
    <div
      className={cn(
        "relative rounded-[1.5rem] border p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)] transition duration-200 hover:-translate-y-1",
        tier.highlighted
          ? "border-[rgba(185,155,85,0.32)] bg-[rgba(236,215,163,0.24)] text-[var(--foreground)]"
          : "border-[var(--border)] bg-white/58 text-[var(--foreground)]"
      )}
    >
      {tier.highlighted ? (
        <Badge variant="gold" className="absolute right-5 top-5">
          Founder pick
        </Badge>
      ) : null}
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--gold-deep)]">
        {tier.name}
      </p>
      <div className="mt-5 flex items-end gap-2">
        <span className="font-display text-5xl font-semibold">{tier.price}</span>
        {tier.price !== "₹0" ? (
          <span className="pb-2 text-sm text-[var(--muted)]">
            /month
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
        {tier.description}
      </p>
      {loading ? (
        <span
          className={buttonVariants({
            variant: tier.highlighted ? "primary" : "secondary",
            size: "lg",
            className: "mt-6 w-full cursor-wait opacity-75"
          })}
        >
          {ctaLabel}
        </span>
      ) : (
        <Link
          href={ctaHref}
          className={buttonVariants({
            variant: isCurrent ? "secondary" : tier.highlighted ? "primary" : "secondary",
            size: "lg",
            className: "mt-6 w-full"
          })}
        >
          {ctaLabel}
        </Link>
      )}
      <ul className="mt-6 space-y-3">
        {tier.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
            <span className="text-[var(--foreground)]">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
