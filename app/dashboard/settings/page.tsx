import type { Metadata } from "next";
import Link from "next/link";
import { Monitor, Rocket, Shield, UserRound, Users } from "lucide-react";
import { ProfileImageCard } from "@/components/settings/profile-image-card";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { brand } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Settings"
};

const settingsCards = [
  { title: "Profile", description: "Review onboarding preferences and the beta setup path connected to your account.", icon: UserRound, href: "/dashboard/onboarding", cta: "Open onboarding" },
  { title: "Help and guidance", description: "Read module guides for Radar, Audit, Brand Vault, Captions, Studio, Dispatch, Health, and Billing.", icon: Monitor, href: "/help", cta: "Open help docs" },
  { title: "Billing and limits", description: "Check your current plan, expiry behavior, locked templates, and usage meters.", icon: Shield, href: "/dashboard/billing", cta: "Open billing" },
  { title: "Workspace and clients", description: "Manage team members, review links, permissions, comments, and approvals.", icon: Users, href: "/dashboard/team", cta: "Open team" }
];

export default function SettingsPage() {
  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Workspace preferences"
        title="Settings"
        description="Beta-safe account and workspace shortcuts. Settings avoids fake controls and sends you to the working surfaces."
      />
      <ProfileImageCard />
      <section className="grid gap-4 md:grid-cols-2">
        {settingsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="p-6">
              <Icon className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="mt-5 font-display text-3xl font-semibold text-[var(--foreground)]">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{card.description}</p>
              <Link href={card.href} className={buttonVariants({ variant: "secondary", className: "mt-5" })}>
                {card.cta}
              </Link>
            </Card>
          );
        })}
      </section>
      <Card className="border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.16)] p-6">
        <Badge variant="gold">LaunchForge {brand.version}</Badge>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Beta workspace</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              This beta build keeps onboarding, help docs, support feedback, and diagnostics visible while launch workflows stabilize.
            </p>
          </div>
          <Rocket className="h-8 w-8 text-[var(--gold-deep)]" aria-hidden="true" />
        </div>
      </Card>
      <Card className="border-[rgba(185,155,85,0.2)] bg-white/58 p-6">
        <Badge variant="outline">Data safety</Badge>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Account deletion is not self-serve in beta</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              To avoid accidental data loss, deletion requests go through support while LaunchForge Beta is active. Existing project, billing, and public-page data is never removed by plan expiry.
            </p>
          </div>
          <Link href="/contact" className={buttonVariants({ variant: "secondary" })}>
            Contact support
          </Link>
        </div>
      </Card>
    </div>
  );
}
