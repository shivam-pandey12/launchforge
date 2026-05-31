import Link from "next/link";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { Badge } from "@/components/ui/badge";
import { routes } from "@/lib/constants";

export function LegalPageShell({
  title,
  updated,
  intro,
  sections
}: {
  title: string;
  updated: string;
  intro: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <>
      <MarketingHeader />
      <main className="px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-4xl">
          <Badge>Legal</Badge>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-4 text-sm font-semibold text-[var(--gold-deep)]">Last updated: {updated}</p>
          <p className="mt-6 text-lg leading-8 text-[var(--muted)]">{intro}</p>
          <div className="mt-10 space-y-5">
            {sections.map((section) => (
              <article
                key={section.heading}
                className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-6 shadow-[0_18px_60px_rgba(42,33,22,0.06)]"
              >
                <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
                  {section.heading}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{section.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-10 rounded-[1.4rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.24)] p-5 text-sm leading-6 text-[var(--muted)]">
            Questions about these starter policies can be sent from the{" "}
            <Link href={routes.contact} className="font-semibold text-[var(--gold-deep)] underline">
              contact page
            </Link>
            . These pages should be reviewed before paid plans or public publishing launch.
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
