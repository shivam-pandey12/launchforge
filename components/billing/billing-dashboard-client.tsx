"use client";

import Link from "next/link";
import { CreditCard, Crown, ShieldCheck } from "lucide-react";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { PaymentHistory } from "@/components/billing/payment-history";
import { PlanBadge } from "@/components/billing/plan-badge";
import { UsageMeter } from "@/components/billing/usage-meter";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useBilling } from "@/hooks/use-billing";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { useWorkspace } from "@/hooks/use-workspace";
import { getPlanConfig, PLAN_CONFIG } from "@/lib/billing/plans";
import { formatFirestoreDate } from "@/lib/date";
import { useState } from "react";

export function BillingDashboardClient() {
  const { profile, effectivePlan, entitlements, usage, payments, loading, error, expired } = useBilling();
  const { projects, loading: projectsLoading } = useUserProjects();
  const { summaries: captionSummaries } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries } = useLaunchDesignSummaries(projects);
  const { summaries: dispatchSummaries } = useDispatchSummaries(projects);
  const { members, reviewLinks } = useWorkspace();
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const totalCaptions = projects.reduce((total, project) => total + (captionSummaries[project.id]?.savedCount || 0), 0);
  const totalDesigns = projects.reduce((total, project) => total + (designSummaries[project.id]?.savedCount || 0), 0);
  const publicPages = projects.filter((project) => dispatchSummaries[project.id]?.settings?.isPublic).length;
  const activeMembers = members.filter((member) => member.status === "active").length || 1;
  const activeReviewLinks = reviewLinks.filter((review) => review.status === "active").length;
  const currentPlan = getPlanConfig(effectivePlan);

  if (loading && projectsLoading && !profile) {
    return <LoadingState title="Loading billing" description="Reading plan, usage, and payment history." />;
  }

  if (!profile) {
    return (
      <EmptyState
        icon={CreditCard}
        title="Login required"
        description="Billing is available after signing in."
        ctaLabel="Login"
        ctaHref="/login"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Billing"
        title="Plans and usage"
        description="Secure monthly plan payments are handled through Razorpay. Saved work stays in your account; limits mainly restrict new usage."
      />

      {message ? <Alert variant={message.type}>{message.text}</Alert> : null}
      {error ? <Alert variant="warning">{error}</Alert> : null}
      {expired ? <Alert variant="warning">Your paid access has expired. Your effective plan is Free until you renew.</Alert> : null}

      <section className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <Card className="border-[rgba(185,155,85,0.28)] bg-[rgba(255,248,236,0.92)] p-7 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge variant="gold">Current plan</Badge>
              <h2 className="mt-4 font-display text-5xl font-semibold text-[var(--foreground)]">{currentPlan.name}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{currentPlan.description}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                Expires: {profile.planExpiresAt ? formatFirestoreDate(profile.planExpiresAt, "Not set") : "No paid expiry"}
              </p>
            </div>
            <PlanBadge plan={effectivePlan} status={profile.planStatus} />
          </div>
        </Card>

        <Card className="p-6">
          <Badge variant="gold">Trust note</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Secure payments powered by Razorpay</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            LaunchForge creates Razorpay orders on the server and unlocks plans only after signature verification. Contact support for manual cancellation or billing help while recurring automation is expanded.
          </p>
        </Card>
      </section>

      <Card className="p-6">
        <Badge variant="soft">Usage meters</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Current usage</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <UsageMeter label="Projects" used={projects.length} limit={entitlements.maxProjects} />
          <UsageMeter label="Public Dispatch pages" used={publicPages} limit={entitlements.maxPublicPages} />
          <UsageMeter label="Saved captions" used={totalCaptions} limit={entitlements.maxCaptions} />
          <UsageMeter label="Launch Studio designs" used={totalDesigns} limit={entitlements.maxLaunchDesigns} />
          <UsageMeter label="PNG exports this month" used={usage?.pngExportsUsed || 0} limit={entitlements.monthlyPngExports} />
          <UsageMeter label="Website audits this month" used={usage?.auditsUsed || 0} limit={entitlements.monthlyAudits} />
          <UsageMeter label="Workspace members" used={activeMembers} limit={entitlements.maxWorkspaceMembers} />
          <UsageMeter label="Client review links" used={activeReviewLinks} limit={entitlements.maxClientReviewLinks} />
        </div>
      </Card>

      <section className="grid gap-5 lg:grid-cols-3">
        {(["free", "pro", "studio"] as const).map((plan) => {
          const config = PLAN_CONFIG[plan];
          const current = effectivePlan === plan;
          return (
            <Card key={plan} className={config.highlighted ? "border-[rgba(185,155,85,0.32)] bg-[rgba(236,215,163,0.18)] p-6" : "p-6"}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">{config.name}</p>
                  <h3 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">{config.priceLabel}</h3>
                </div>
                {current ? <PlanBadge plan={plan} status={profile.planStatus} /> : config.highlighted ? <Crown className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" /> : null}
              </div>
              <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{config.description}</p>
              <ul className="mt-5 grid gap-2 text-sm text-[var(--foreground)]">
                {config.features.slice(0, 5).map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan === "free" ? (
                <Link href="/dashboard" className="premium-focus mt-6 inline-flex h-11 w-full items-center justify-center rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82">
                  {current ? "Current plan" : "Use Free"}
                </Link>
              ) : current ? (
                <div className="mt-6 rounded-full border border-[var(--border)] bg-white/45 px-4 py-3 text-center text-sm font-semibold text-[var(--muted)]">Current plan</div>
              ) : (
                <CheckoutButton plan={plan} className="mt-6 w-full justify-center" onMessage={setMessage}>
                  Upgrade to {config.name}
                </CheckoutButton>
              )}
            </Card>
          );
        })}
      </section>

      <PaymentHistory payments={payments} />
    </div>
  );
}
