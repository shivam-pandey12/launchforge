"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { PlanBadge } from "@/components/billing/plan-badge";
import { PlanComparisonTable } from "@/components/billing/plan-comparison-table";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { SectionHeader } from "@/components/shared/section-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";
import { PLAN_CONFIG, getEffectivePlan } from "@/lib/billing/plans";
import { faqs } from "@/lib/mock-data";
import { routes } from "@/lib/constants";

export function PricingPageClient() {
  const { user, profile, loading: authLoading } = useAuth();
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const effectivePlan = getEffectivePlan(profile);

  return (
    <>
      <MarketingHeader />
      <main className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-7xl text-center">
          <Badge>Pricing</Badge>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
            {user ? "Manage your plan. Upgrade when your launch system grows." : "Start simple. Upgrade when your launch system grows."}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">
            LaunchForge Beta includes clear Free, Pro, and Studio limits for projects, audits, exports, public pages, templates, team members, client review links, and branding removal. Monthly plan payments are handled securely through Razorpay.
          </p>
          <div className="mt-6 flex justify-center">
            {profile ? <PlanBadge plan={effectivePlan} status={profile.planStatus} /> : null}
          </div>
          {message ? <Alert variant={message.type} className="mx-auto mt-6 max-w-3xl text-left">{message.text}</Alert> : null}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {authLoading ? (
              <span className={buttonVariants({ variant: "primary", size: "lg", className: "cursor-wait opacity-75" })}>
                Checking session...
              </span>
            ) : (
              <Link href={user ? routes.dashboard : routes.signup} className={buttonVariants({ variant: "primary", size: "lg" })}>
                {user ? "Open dashboard" : "Start free"}
              </Link>
            )}
            <Link href={routes.contact} className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Talk to MH Horizon
            </Link>
          </div>
        </section>

        <section className="mx-auto mt-16 grid max-w-7xl gap-5 lg:grid-cols-3">
          {(["free", "pro", "studio"] as const).map((plan) => {
            const config = PLAN_CONFIG[plan];
            const current = effectivePlan === plan;
            return (
              <Card key={plan} className={config.highlighted ? "relative border-[rgba(185,155,85,0.32)] bg-[rgba(236,215,163,0.2)] p-6" : "relative p-6"}>
                {config.highlighted ? <Badge variant="gold" className="absolute right-5 top-5">Founder pick</Badge> : null}
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">{config.name}</p>
                <h2 className="mt-5 font-display text-5xl font-semibold text-[var(--foreground)]">{config.priceLabel}</h2>
                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{config.description}</p>
                {authLoading ? (
                  <span className={buttonVariants({ variant: "secondary", size: "lg", className: "mt-6 w-full cursor-wait opacity-75" })}>
                    Checking session...
                  </span>
                ) : plan === "free" ? (
                  <Link href={user ? routes.dashboard : routes.signup} className={buttonVariants({ variant: current ? "secondary" : "primary", size: "lg", className: "mt-6 w-full" })}>
                    {current ? "Current plan" : "Start free"}
                  </Link>
                ) : current ? (
                  <div className="mt-6 rounded-full border border-[var(--border)] bg-white/45 px-4 py-3 text-center text-sm font-semibold text-[var(--muted)]">Current plan</div>
                ) : user ? (
                  <CheckoutButton plan={plan} className="mt-6 w-full justify-center" onMessage={setMessage}>
                    Upgrade to {config.name}
                  </CheckoutButton>
                ) : (
                  <Link href={`/signup?plan=${plan}`} className={buttonVariants({ variant: config.highlighted ? "primary" : "secondary", size: "lg", className: "mt-6 w-full" })}>
                    Upgrade to {config.name}
                  </Link>
                )}
                <ul className="mt-6 space-y-3">
                  {config.features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                      <span className="text-[var(--foreground)]">{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </section>

        <section className="mx-auto mt-16 max-w-7xl rounded-[1.6rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_24px_80px_rgba(42,33,22,0.08)] sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="soft">Comparison</Badge>
              <h2 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">
                Plan limits and entitlements
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-[var(--muted)]">
              You keep access to saved work if a plan expires; limits mainly restrict new usage.
            </p>
          </div>
          <div className="mt-8">
            <PlanComparisonTable />
          </div>
          <Alert variant="warning" className="mt-6">
            LaunchForge is in public beta. Beta pricing may change with notice as the product matures. Saved work is not deleted if a plan expires; limits mainly restrict new projects, audits, exports, public pages, team seats, review links, and premium template actions.
          </Alert>
        </section>

        <section className="mx-auto mt-16 max-w-5xl">
          <SectionHeader eyebrow="Billing FAQ" title="Simple billing, no surprise unlocks" />
          <div className="mt-10 grid gap-4">
            <div className="rounded-[1.2rem] border border-[var(--border)] bg-white/58 p-5">
              <h3 className="flex items-center gap-3 font-semibold text-[var(--foreground)]">
                <ShieldCheck className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                Are payments verified server-side?
              </h3>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Yes. LaunchForge creates Razorpay orders on the server and unlocks plans only after verifying the Razorpay payment signature.</p>
            </div>
            {faqs.slice(0, 3).map((faq) => (
              <div key={faq.question} className="rounded-[1.2rem] border border-[var(--border)] bg-white/58 p-5">
                <h3 className="flex items-center gap-3 font-semibold text-[var(--foreground)]">
                  <CheckCircle2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                  {faq.question}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
