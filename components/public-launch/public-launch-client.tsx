"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink, RadioTower } from "lucide-react";
import { UpdateTypeBadge } from "@/components/dispatch/update-type-badge";
import { PublicAnalyticsTracker } from "@/components/public-launch/public-analytics-tracker";
import { ShareButtons } from "@/components/public-launch/share-buttons";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { publicPath, publicPostPath } from "@/lib/dispatch/utils";
import { getDispatchStylePreset } from "@/lib/dispatch/styles";
import { formatFirestoreDate } from "@/lib/date";
import { trackPublicAnalytics } from "@/lib/public-pages/analytics";
import { usePublicLaunchPage } from "@/hooks/use-public-launch-page";
import { cn } from "@/lib/utils";

function SocialLinks({ links }: { links: Record<string, string> }) {
  const entries = Object.entries(links).filter(([, value]) => value && /^https?:\/\//i.test(value));
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {entries.slice(0, 6).map(([key, value]) => (
        <a
          key={key}
          href={value}
          target="_blank"
          rel="noreferrer"
          className="premium-focus rounded-full border border-[rgba(185,155,85,0.26)] bg-white/48 px-4 py-2 text-sm font-semibold capitalize text-[var(--foreground)] transition hover:bg-white/78"
        >
          {key}
        </a>
      ))}
    </div>
  );
}

export function PublicLaunchClient({ publicSlug }: { publicSlug: string }) {
  const { page, posts, loading, postsLoading, error } = usePublicLaunchPage(publicSlug);

  if (loading) {
    return <LoadingState title="Loading launch page" description="Opening the public Dispatch page." />;
  }

  if (error && !page) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Launch page not found"
        description="This page is private, disabled, or no longer available."
        ctaLabel="Back to LaunchForge"
        ctaHref="/"
      />
    );
  }

  if (!page) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Launch page not found"
        description="This page is private, disabled, or no longer available."
        ctaLabel="Back to LaunchForge"
        ctaHref="/"
      />
    );
  }

  const featured = posts.find((post) => post.featured || post.pinned) || posts[0] || null;
  const style = getDispatchStylePreset(page.dispatchStyleKey);
  const darkStyle = style.previewTone === "dark";

  return (
    <main
      className={cn(
        "min-h-screen overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8",
        darkStyle ? "bg-[var(--midnight)] text-[#fff8ec]" : "bg-[var(--background)] text-[var(--foreground)]"
      )}
    >
      <PublicAnalyticsTracker eventType="launch_page_view" publicSlug={page.publicSlug} />
      <div className="mx-auto grid max-w-6xl gap-6">
        <header
          className={cn(
            "rounded-[2rem] border p-4 shadow-[0_24px_80px_rgba(42,33,22,0.08)] backdrop-blur-xl",
            darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.06]" : "border-[var(--border)] bg-[rgba(255,248,236,0.86)]"
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--midnight)] text-sm font-bold text-[var(--gold-soft)]">
                {page.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={page.logoUrl} alt="" className="h-full w-full rounded-2xl object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                ) : (
                  page.projectName.slice(0, 2).toUpperCase()
                )}
              </span>
              <span>
                <span className="block font-display text-2xl font-semibold">{page.projectName}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Dispatch Page</span>
              </span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <ShareButtons
                publicSlug={page.publicSlug}
                path={publicPath(page.publicSlug)}
                title={page.publicTitle || page.projectName}
                text={page.publicTagline}
                compact
              />
              {page.publicUrl ? (
                <a
                  href={page.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => void trackPublicAnalytics({ eventType: "cta_click", publicSlug: page.publicSlug }, { dedupe: true })}
                  className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] transition hover:bg-[#e8cd86]"
                >
                  {page.publicCta || "Visit project"}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </header>

        <section
          className={cn(
            "grid gap-6 rounded-[2rem] border p-6 shadow-[0_28px_90px_rgba(42,33,22,0.08)] lg:grid-cols-[1fr_0.72fr] lg:p-10",
            darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.06]" : "border-[var(--border)] bg-[rgba(255,248,236,0.74)]"
          )}
        >
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="gold">{page.projectType}</Badge>
              <Badge variant={darkStyle ? "dark" : "soft"}>{style.title}</Badge>
            </div>
            <h1 className={cn("mt-5 font-display text-5xl font-semibold leading-[0.95] sm:text-7xl", darkStyle ? "text-[#fff8ec]" : "text-[var(--foreground)]")}>
              {page.publicTitle}
            </h1>
            <p className={cn("mt-5 max-w-3xl text-xl leading-8", darkStyle ? "text-[#d8cbb3]" : "text-[var(--muted)]")}>{page.publicTagline}</p>
            <p className={cn("mt-5 max-w-3xl text-sm leading-7", darkStyle ? "text-[#cbb992]" : "text-[var(--muted-dark)]")}>{page.publicDescription}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {page.publicUrl ? (
                <a
                  href={page.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => void trackPublicAnalytics({ eventType: "cta_click", publicSlug: page.publicSlug }, { dedupe: true })}
                  className="premium-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--midnight)] px-5 text-sm font-semibold text-[#fff8ec] shadow-[0_18px_45px_rgba(17,16,13,0.2)] transition hover:bg-[#24211c] hover:text-[#fff8ec]"
                >
                  {page.publicCta || "Visit project"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              <Link
                href={`/launch/${page.publicSlug}/updates`}
                className="premium-focus inline-flex h-12 items-center justify-center rounded-full border border-[var(--border)] bg-white/58 px-5 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
              >
                View all updates
              </Link>
            </div>
          </div>
          <div className="rounded-[1.7rem] border border-[rgba(185,155,85,0.24)] bg-[var(--midnight)] p-6 text-[#fff8ec] shadow-[0_24px_70px_rgba(17,16,13,0.22)]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">Launch snapshot</p>
            {page.showLaunchScore ? (
              <div className="mt-5">
                <p className="font-display text-6xl font-semibold">{page.launchReadinessScore}%</p>
                <p className="mt-1 text-sm text-[#d8cbb3]">Launch readiness from manual Launch Radar progress.</p>
              </div>
            ) : null}
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs text-[#d8cbb3]">
              <span className="rounded-2xl border border-[rgba(236,215,163,0.14)] bg-white/[0.06] px-3 py-2">
                <strong className="block text-base text-[#fff8ec]">{page.viewCount}</strong>
                Views
              </span>
              <span className="rounded-2xl border border-[rgba(236,215,163,0.14)] bg-white/[0.06] px-3 py-2">
                <strong className="block text-base text-[#fff8ec]">{page.shareCount}</strong>
                Shares
              </span>
              <span className="rounded-2xl border border-[rgba(236,215,163,0.14)] bg-white/[0.06] px-3 py-2">
                <strong className="block text-base text-[#fff8ec]">{page.ctaClickCount}</strong>
                CTA
              </span>
            </div>
            {page.showReportsBadge ? <Badge variant="dark" className="mt-5">Readiness report available in LaunchForge</Badge> : null}
            {page.showSocialLinks ? <div className="mt-5"><SocialLinks links={page.socialLinks} /></div> : null}
          </div>
        </section>

        {featured ? (
          <section className={cn("rounded-[2rem] border p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.07]" : "border-[var(--border)] bg-[rgba(255,248,236,0.86)]")}>
            <div className="flex flex-wrap gap-2">
              <UpdateTypeBadge type={featured.updateType} />
              {featured.version ? <Badge variant="outline">{featured.version}</Badge> : null}
              {featured.pinned ? <Badge variant="gold">Pinned</Badge> : null}
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold">{featured.title}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--muted)]">{featured.summary}</p>
            <Link href={publicPostPath(page.publicSlug, featured.slug)} className="mt-5 inline-flex text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Read featured update
            </Link>
          </section>
        ) : null}

        {page.showTimeline ? (
          <section className={cn("rounded-[2rem] border p-6", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.06]" : "border-[var(--border)] bg-[rgba(255,248,236,0.72)]")}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Update timeline</p>
                <h2 className="mt-2 font-display text-4xl font-semibold">Latest Dispatch posts</h2>
              </div>
              <Link href={`/launch/${page.publicSlug}/updates`} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
                Open timeline
              </Link>
            </div>
            {postsLoading ? <p className="mt-6 text-sm text-[var(--muted)]">Loading updates...</p> : null}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {posts.slice(0, 4).map((post) => (
                <Link key={post.slug} href={publicPostPath(page.publicSlug, post.slug)} className={cn("premium-focus rounded-[1.4rem] border p-5 transition hover:-translate-y-1", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-black/18 hover:bg-black/28" : "border-[var(--border)] bg-white/48 hover:bg-white/78")}>
                  <div className="flex flex-wrap gap-2">
                    <UpdateTypeBadge type={post.updateType} />
                    <Badge variant="outline">{formatFirestoreDate(post.publishedAt, "recently")}</Badge>
                  </div>
                  <h3 className="mt-4 font-display text-3xl font-semibold">{post.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{post.summary}</p>
                </Link>
              ))}
            </div>
            {posts.length === 0 && !postsLoading ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-8 text-center">
                <p className="font-semibold">No published updates yet</p>
                <p className="mt-2 text-sm text-[var(--muted)]">Published Dispatch posts will appear here.</p>
              </div>
            ) : null}
          </section>
        ) : null}

        {page.showBranding ? (
          <footer className="pb-6 text-center text-sm text-[var(--muted)]">
            Built with <Link href="/" className="font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">LaunchForge by MH Horizon</Link>
          </footer>
        ) : null}
      </div>
    </main>
  );
}
