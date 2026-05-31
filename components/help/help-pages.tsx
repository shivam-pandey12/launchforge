import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { helpArticles, type HelpArticle } from "@/lib/help/content";

function HelpShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingHeader />
      <main className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">{children}</main>
      <MarketingFooter />
    </>
  );
}

export function HelpIndexPage() {
  return (
    <HelpShell>
      <section className="mx-auto max-w-7xl">
        <Badge>LaunchForge Beta help</Badge>
        <h1 className="mt-6 max-w-4xl font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
          Learn the launch workflow before beta users hit friction.
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-[var(--muted)]">
          Each guide explains what the module does, when to use it, common mistakes, beta limits, and where to go next.
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {helpArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/help/${article.slug}`}
              className="premium-focus rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-5 shadow-[0_18px_60px_rgba(42,33,22,0.06)] transition hover:-translate-y-1 hover:bg-white/78"
            >
              <BookOpen className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="mt-5 font-display text-3xl font-semibold text-[var(--foreground)]">{article.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{article.summary}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-deep)]">
                Read guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </HelpShell>
  );
}

function ListBlock({ title, icon: Icon, items }: { title: string; icon: LucideIcon; items: string[] }) {
  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-3 font-display text-3xl font-semibold text-[var(--foreground)]">
        <Icon className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
        {title}
      </h2>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item} className="rounded-2xl border border-[var(--border)] bg-white/48 p-3 text-sm leading-6 text-[var(--muted)]">
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function HelpArticlePage({ article }: { article: HelpArticle }) {
  return (
    <HelpShell>
      <article className="mx-auto max-w-5xl">
        <Badge>Help guide</Badge>
        <h1 className="mt-6 font-display text-5xl font-semibold leading-tight text-[var(--foreground)] sm:text-6xl">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-[var(--muted)]">{article.summary}</p>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="flex items-center gap-3 font-display text-3xl font-semibold text-[var(--foreground)]">
              <Info className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              What it does
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{article.whatItDoes}</p>
          </Card>
          <Card className="p-5">
            <h2 className="flex items-center gap-3 font-display text-3xl font-semibold text-[var(--foreground)]">
              <BookOpen className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              When to use it
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{article.whenToUse}</p>
          </Card>
          <ListBlock title="Steps" icon={CheckCircle2} items={article.steps} />
          <ListBlock title="Common mistakes" icon={CircleAlert} items={article.mistakes} />
          <ListBlock title="Beta limitations" icon={Info} items={article.limitations} />
          <Card className="p-5">
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Related actions</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {article.related.map((item) => (
                <Link key={item.href} href={item.href} className={buttonVariants({ variant: "secondary" })}>
                  {item.label}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </article>
    </HelpShell>
  );
}
