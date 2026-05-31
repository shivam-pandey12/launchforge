import type { Metadata } from "next";
import {
  BarChart3,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  Copy,
  FileBarChart2,
  Globe2,
  HeartPulse,
  Printer,
  Sparkles
} from "lucide-react";
import { HeroAuthCtas } from "@/components/marketing/auth-aware-actions";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { FeatureGrid } from "@/components/shared/feature-grid";
import { MockDashboardPreview } from "@/components/shared/mock-dashboard-preview";
import { PricingCard } from "@/components/shared/pricing-card";
import { SectionHeader } from "@/components/shared/section-header";
import { TemplatePreviewCard } from "@/components/shared/template-preview-card";
import { Badge } from "@/components/ui/badge";
import {
  faqs,
  howItWorks,
  pricingTiers,
  problemCards,
  templatePacks
} from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "LaunchForge Beta — Launch Toolkit for Indie Builders",
  description:
    "Prepare, package, publish, and track product launches from one premium dashboard.",
  openGraph: {
    title: "LaunchForge Beta — Launch Toolkit for Indie Builders",
    description:
      "Prepare, package, publish, and track product launches from one premium dashboard.",
    images: ["/launchforge-og.png"]
  }
};

const readinessCards = [
  {
    title: "Launch Health",
    description:
      "See one private combined score across Launch Radar, Auto Audit, Brand Vault, captions, Launch Studio, Dispatch, and project profile completeness.",
    icon: HeartPulse,
    status: "New"
  },
  {
    title: "Launch Radar",
    description:
      "Generate project-specific launch checklists for SaaS products, websites, games, tools, blogs, portfolios, apps, and local businesses.",
    icon: ClipboardCheck,
    status: "Available"
  },
  {
    title: "Readiness Score",
    description:
      "Track launch readiness using completed tasks, required items, category progress, and weighted checklist points.",
    icon: BarChart3,
    status: "Available"
  },
  {
    title: "Critical Blockers",
    description:
      "See the most important missing items before announcing your project publicly.",
    icon: CircleAlert,
    status: "Available"
  },
  {
    title: "Rule-Based Reports",
    description:
      "Get a structured readiness report with risk level, confidence label, strongest categories, weakest categories, and next best actions.",
    icon: FileBarChart2,
    status: "New"
  },
  {
    title: "Auto Website Audit",
    description:
      "Run bounded public checks for metadata, HTTPS, mobile viewport, social previews, legal pages, sitemap, robots, and limited internal links.",
    icon: Globe2,
    status: "New"
  }
];

const reportPreviewRows = [
  ["Strongest", "Mobile, Content, Trust"],
  ["Weakest", "Legal, Analytics, Launch Day"],
  ["Next action", "Finish legal basics before public promotion"]
] as const;

export default function HomePage() {
  return (
    <>
      <MarketingHeader />
      <main className="overflow-hidden">
        <section className="px-4 pb-20 pt-32 sm:px-6 lg:px-8 lg:pt-36">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <Badge>LaunchForge Beta v0.1</Badge>
              <h1 className="mt-6 max-w-4xl font-display text-5xl font-semibold leading-[0.96] text-[var(--foreground)] sm:text-6xl lg:text-7xl">
                Launch smarter. Announce better. Ship with confidence.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">
                Prepare, package, publish, and track product launches from one premium dashboard. LaunchForge Beta helps you move from project setup to Launch Radar, Auto Audit, Brand Vault, captions, launch designs, Dispatch pages, Launch Health, and lightweight analytics without AI dependency.
              </p>
              <HeroAuthCtas />
              <p className="mt-6 flex max-w-2xl items-start gap-3 text-sm leading-6 text-[var(--muted)]">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                Beta workflow: create project → Launch Radar + Auto Audit → Brand Vault, captions, and designs → Dispatch → Launch Health and analytics.
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
                Built for websites, SaaS products, games, tools, portfolios, apps, and creator projects.
              </p>
            </div>
            <MockDashboardPreview />
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="The launch gap"
              title="Builders finish the product, then rush the release."
              description="The final week is where good products often lose polish. LaunchForge gives every small team a calmer control room before the public sees the work."
            />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {problemCards.map((problem) => (
                <div
                  key={problem}
                  className="rounded-[1.35rem] border border-[var(--border)] bg-white/55 p-5 shadow-[0_18px_60px_rgba(42,33,22,0.06)]"
                >
                  <CircleAlert className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-2xl font-semibold text-[var(--foreground)]">
                    {problem}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    A polished launch system keeps this visible before it becomes a launch-day problem.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="Launch clarity"
              title="Know what is missing before you launch."
              description="LaunchForge turns manual checklist progress, bounded public website checks, and creative launch modules into clearer health signals, blockers, risk levels, and clean launch reports."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {readinessCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-[1.35rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_18px_60px_rgba(42,33,22,0.06)] transition hover:-translate-y-1 hover:bg-white/78"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge variant={card.status === "New" ? "gold" : "soft"}>{card.status}</Badge>
                    </div>
                    <h3 className="mt-6 font-display text-3xl font-semibold text-[var(--foreground)]">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{card.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="Product status"
              title="Real launch intelligence now, creative modules next."
              description="Launch Health, Launch Radar, readiness scoring, Auto Website Audit, rule-based reports, Brand Vault, Template Library, Caption Studio, Launch Studio, Dispatch pages, and Razorpay-backed billing are available. Optional AI stays clearly marked as future work."
            />
            <FeatureGrid />
          </div>
        </section>

        <section id="how-it-works" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="How it works"
              title="A cleaner launch flow from first checklist to public update."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {howItWorks.map((step, index) => (
                <div
                  key={step}
                  className="relative rounded-[1.35rem] border border-[var(--border)] bg-white/58 p-6 shadow-[0_18px_60px_rgba(42,33,22,0.06)]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--gold-soft)] text-sm font-bold text-[var(--midnight)] shadow-[0_12px_26px_rgba(155,113,48,0.16)]">
                    {index + 1}
                  </span>
                  <h3 className="mt-8 font-display text-3xl font-semibold text-[var(--foreground)]">
                    {step}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    Keep the next action visible with a focused workflow and polished preview state.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <SectionHeader
              align="left"
              eyebrow="Readiness report"
              title="A launch report your project can actually use."
              description="Review risk level, confidence, strongest categories, weakest categories, next best actions, and separate public website audit signals without AI dependency."
            />
            <div className="glass-panel rounded-[2rem] bg-[rgba(255,248,236,0.92)] p-5 sm:p-6">
              <div className="flex flex-col gap-5 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Readiness report</p>
                  <h3 className="mt-2 font-display text-4xl font-semibold text-[var(--foreground)]">78/100</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Medium Risk · Strong launch confidence</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="soft">Medium Risk</Badge>
                  <Badge variant="gold">Strong confidence</Badge>
                </div>
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
                <div className="grid gap-3">
                  {reportPreviewRows.map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-[var(--border)] bg-white/58 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">{label}</p>
                      <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-[1.35rem] border border-[var(--border)] bg-white/58 p-4">
                  <FileBarChart2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                  <h4 className="mt-4 text-xl font-semibold text-[var(--foreground)]">Report actions</h4>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    Print a clean report or copy a concise launch summary for your notes.
                  </p>
                  <div className="mt-5 grid gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.22)] px-3 py-2 text-sm font-semibold text-[var(--foreground)]">
                      <Printer className="h-4 w-4" aria-hidden="true" />
                      Print report
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.22)] px-3 py-2 text-sm font-semibold text-[var(--foreground)]">
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy summary
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <SectionHeader
              align="left"
              eyebrow="Dashboard preview"
              title="The launch control room now reflects real readiness work."
              description="The dashboard connects project data, Launch Health, Launch Radar progress, Auto Website Audit signals, critical blockers, risk levels, and report summaries in one calm workspace."
            />
            <MockDashboardPreview compact />
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="Template packs"
              title="Launch visuals with a consistent premium template system."
              description="Browse the Template Library for caption formats, Launch Studio packs, Dispatch page styles, and share-ready launch systems."
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {templatePacks.map((pack) => (
                <TemplatePreviewCard key={pack.title} {...pack} />
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow="Pricing preview"
              title="Start simple. Upgrade when your launch system grows."
              description="Free, Pro, and Studio plans now use secure Razorpay checkout with server-side payment verification."
            />
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {pricingTiers.map((tier) => (
                <PricingCard key={tier.name} tier={tier} />
              ))}
            </div>
            <div className="mt-8 rounded-[1.3rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.24)] p-5 text-center text-sm font-semibold text-[var(--gold-deep)]">
              Paid plans unlock higher limits for projects, audits, captions, Launch Studio exports, Dispatch pages, premium templates, and branding removal.
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <SectionHeader eyebrow="FAQ" title="Straight answers for the current product." />
            <div className="mt-12 grid gap-4">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-[1.2rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_14px_40px_rgba(42,33,22,0.05)]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[var(--foreground)]">
                    {faq.question}
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--gold-deep)]" aria-hidden="true" />
                  </summary>
                  <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
