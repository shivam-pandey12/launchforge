"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, RadioTower } from "lucide-react";
import { UpdateTypeBadge } from "@/components/dispatch/update-type-badge";
import { PublicAnalyticsTracker } from "@/components/public-launch/public-analytics-tracker";
import { ShareButtons } from "@/components/public-launch/share-buttons";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { publicPostPath } from "@/lib/dispatch/utils";
import { getDispatchStylePreset } from "@/lib/dispatch/styles";
import { formatFirestoreDate } from "@/lib/date";
import { trackPublicAnalytics } from "@/lib/public-pages/analytics";
import { usePublicLaunchPost } from "@/hooks/use-public-launch-page";
import { cn } from "@/lib/utils";

export function PublicPostClient({
  publicSlug,
  postSlug
}: {
  publicSlug: string;
  postSlug: string;
}) {
  const { page, post, loading } = usePublicLaunchPost(publicSlug, postSlug);

  if (loading) {
    return <LoadingState title="Loading Dispatch post" description="Opening the public update." />;
  }

  if (!page || !post) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Update not found"
        description="This update is private, unpublished, or no longer available."
        ctaLabel="Back to LaunchForge"
        ctaHref="/"
      />
    );
  }
  const style = getDispatchStylePreset(page.dispatchStyleKey);
  const darkStyle = style.previewTone === "dark";

  return (
    <main className={cn("min-h-screen overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8", darkStyle ? "bg-[var(--midnight)] text-[#fff8ec]" : "bg-[var(--background)] text-[var(--foreground)]")}>
      <PublicAnalyticsTracker eventType="post_view" publicSlug={page.publicSlug} postSlug={post.slug} />
      <article className="mx-auto grid max-w-4xl gap-6">
        <header className={cn("rounded-[2rem] border p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)] lg:p-10", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.07]" : "border-[var(--border)] bg-[rgba(255,248,236,0.86)]")}>
          <div className="flex flex-wrap gap-2">
            <Link href={`/launch/${page.publicSlug}/updates`} className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Updates
            </Link>
            <ShareButtons
              publicSlug={page.publicSlug}
              postSlug={post.slug}
              path={publicPostPath(page.publicSlug, post.slug)}
              title={post.title}
              text={post.summary}
              compact
            />
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            <UpdateTypeBadge type={post.updateType} />
            {post.version ? <Badge variant="outline">{post.version}</Badge> : null}
            <Badge variant="outline">{formatFirestoreDate(post.publishedAt, "recently")}</Badge>
          </div>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-tight sm:text-6xl">{post.title}</h1>
          <p className={cn("mt-5 max-w-3xl text-lg leading-8", darkStyle ? "text-[#d8cbb3]" : "text-[var(--muted)]")}>{post.summary}</p>
          {post.coverImageUrl ? (
            <div className="mt-8 overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--cream)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImageUrl} alt="" className="max-h-[28rem] w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
            </div>
          ) : null}
        </header>

        <section className={cn("rounded-[2rem] border p-6 shadow-[0_18px_70px_rgba(42,33,22,0.06)] lg:p-10", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.07]" : "border-[var(--border)] bg-[rgba(255,248,236,0.82)]")}>
          <div className="prose prose-neutral max-w-none">
            <p className={cn("whitespace-pre-line text-base leading-8", darkStyle ? "text-[#fff8ec]" : "text-[var(--foreground)]")}>{post.content}</p>
          </div>
          {post.tags.length ? (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => <Badge key={tag} variant="soft">#{tag}</Badge>)}
            </div>
          ) : null}
        </section>

        <footer className={cn("rounded-[2rem] border p-6", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.06]" : "border-[var(--border)] bg-[rgba(255,248,236,0.72)]")}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{page.publicTitle}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{page.publicTagline}</p>
            </div>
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
        </footer>
      </article>
    </main>
  );
}
