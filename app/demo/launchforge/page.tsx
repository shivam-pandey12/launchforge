import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, ClipboardCheck, FileText, HeartPulse, ImageIcon, RadioTower, Sparkles } from "lucide-react";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/constants";

export const metadata: Metadata = {
  title: "LaunchForge Demo Workflow",
  description: "A static beta demo of the LaunchForge launch preparation workflow."
};

const workflow = [
  { title: "Create project", detail: "Demo Launch Project starts with type, tagline, audience, and status.", icon: Sparkles },
  { title: "Launch Radar", detail: "Manual checklist progress reveals critical blockers before public promotion.", icon: ClipboardCheck },
  { title: "Auto Audit", detail: "Public website checks stay separate from manual readiness.", icon: BarChart3 },
  { title: "Brand Vault", detail: "Tone, colors, CTA, hashtags, and tagline variants feed creative tools.", icon: Sparkles },
  { title: "Captions", detail: "Deterministic templates generate editable launch copy without AI.", icon: FileText },
  { title: "Launch Studio", detail: "Template-based social cards can be saved and exported as PNG.", icon: ImageIcon },
  { title: "Dispatch", detail: "Draft updates remain private until published to a public-safe mirror.", icon: RadioTower },
  { title: "Launch Health", detail: "A private combined score points to the next best action.", icon: HeartPulse }
];

export default function LaunchForgeDemoPage() {
  return (
    <>
      <MarketingHeader />
      <main className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <section className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Badge variant="gold">Static beta demo</Badge>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
              See how LaunchForge prepares a launch before you create real data.
            </h1>
            <p className="mt-5 text-lg leading-8 text-[var(--muted)]">
              This demo uses sample content only. No Firestore project, private account data, public Dispatch page, or website audit is created here.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={routes.signup} className={buttonVariants({ variant: "primary", size: "lg" })}>
                Start free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={routes.help} className={buttonVariants({ variant: "secondary", size: "lg" })}>
                Read help center
              </Link>
            </div>
          </div>
          <Card className="p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Sample Launch Health</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                ["Health", "78/100"],
                ["Radar", "21/34"],
                ["Audit", "Not run"]
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[var(--border)] bg-white/55 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-[1.4rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.22)] p-5">
              <p className="font-semibold text-[var(--foreground)]">Next best action</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Finish legal basics before public promotion and save one Dispatch update draft.</p>
            </div>
          </Card>
        </section>

        <section className="mx-auto mt-16 max-w-7xl">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {workflow.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-5">
                  <Icon className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
                  <h2 className="mt-5 font-display text-3xl font-semibold text-[var(--foreground)]">{item.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.detail}</p>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
