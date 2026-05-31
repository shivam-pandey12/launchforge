import type { Metadata } from "next";
import { BriefcaseBusiness, LifeBuoy, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact MH Horizon about LaunchForge product support, business inquiries, and feedback."
};

const supportCards = [
  {
    title: "Product support",
    description: "Questions about LaunchForge Beta, onboarding, Launch Radar, audits, billing, public pages, or module workflows.",
    icon: LifeBuoy
  },
  {
    title: "Business inquiry",
    description: "Discuss collaboration, future studio plans, or LaunchForge for client launch workflows.",
    icon: BriefcaseBusiness
  },
  {
    title: "Feedback",
    description: "Share what would make launch preparation cleaner for your product, site, game, or tool.",
    icon: MessageSquare
  }
];

export default function ContactPage() {
  return (
    <>
      <MarketingHeader />
      <main className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <section className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <Badge>LaunchForge Beta support</Badge>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
              Tell us what you are preparing to launch.
            </h1>
            <p className="mt-5 text-lg leading-8 text-[var(--muted)]">
              LaunchForge Beta is being tested with indie builders, creators, small teams, and website owners who want a more polished release process. Use this form for support, billing, bug reports, refunds, or product feedback.
            </p>
            <p className="mt-4 rounded-[1.2rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.2)] p-4 text-sm leading-6 text-[var(--gold-deep)]">
              For urgent billing help, include your registered account email plus any Razorpay payment or order reference. This helps MH Horizon trace the checkout safely without asking for sensitive payment details.
            </p>
            <div className="mt-10 grid gap-4">
              {supportCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="rounded-[1.3rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_16px_50px_rgba(42,33,22,0.06)]">
                    <Icon className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                    <h2 className="mt-4 font-display text-3xl font-semibold text-[var(--foreground)]">{card.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{card.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <ContactForm />
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
