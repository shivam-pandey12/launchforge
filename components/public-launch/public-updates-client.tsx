"use client";

import Link from "next/link";
import { RadioTower } from "lucide-react";
import { UpdateTypeBadge } from "@/components/dispatch/update-type-badge";
import { PublicAnalyticsTracker } from "@/components/public-launch/public-analytics-tracker";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { publicPostPath } from "@/lib/dispatch/utils";
import { getDispatchStylePreset } from "@/lib/dispatch/styles";
import { formatFirestoreDate } from "@/lib/date";
import { usePublicLaunchPage } from "@/hooks/use-public-launch-page";
import { cn } from "@/lib/utils";

export function PublicUpdatesClient({ publicSlug }: { publicSlug: string }) {
  const { page, posts, loading, postsLoading } = usePublicLaunchPage(publicSlug);

  if (loading) {
    return <LoadingState title="Loading update timeline" description="Opening public Dispatch updates." />;
  }

  if (!page) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Update timeline not found"
        description="This page is private, disabled, or no longer available."
        ctaLabel="Back to LaunchForge"
        ctaHref="/"
      />
    );
  }
  const style = getDispatchStylePreset(page.dispatchStyleKey);
  const darkStyle = style.previewTone === "dark";

  return (
    <main className={cn("min-h-screen overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8", darkStyle ? "bg-[var(--midnight)] text-[#fff8ec]" : "bg-[var(--background)] text-[var(--foreground)]")}>
      <PublicAnalyticsTracker eventType="updates_page_view" publicSlug={page.publicSlug} />
      <div className="mx-auto grid max-w-5xl gap-6">
        <header className={cn("rounded-[2rem] border p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.07]" : "border-[var(--border)] bg-[rgba(255,248,236,0.86)]")}>
          <Link href={`/launch/${page.publicSlug}`} className="text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
            Back to launch page
          </Link>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-tight sm:text-6xl">{page.publicTitle} updates</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted)]">
            Public Dispatch timeline for launches, fixes, features, milestones, and announcements.
          </p>
        </header>

        {postsLoading ? <LoadingState title="Loading posts" description="Fetching published updates." /> : null}

        {posts.length === 0 && !postsLoading ? (
          <EmptyState
            icon={RadioTower}
            title="No published updates yet"
            description="Published Dispatch posts will appear on this public timeline."
            ctaLabel="Back to launch page"
            ctaHref={`/launch/${page.publicSlug}`}
          />
        ) : (
          <section className="grid gap-4">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={publicPostPath(page.publicSlug, post.slug)}
                className={cn("premium-focus rounded-[1.5rem] border p-6 shadow-[0_18px_60px_rgba(42,33,22,0.06)] transition hover:-translate-y-1", darkStyle ? "border-[rgba(236,215,163,0.16)] bg-white/[0.07] hover:bg-white/[0.1]" : "border-[var(--border)] bg-[rgba(255,248,236,0.78)] hover:bg-[rgba(255,248,236,0.94)]")}
              >
                <div className="flex flex-wrap gap-2">
                  <UpdateTypeBadge type={post.updateType} />
                  {post.version ? <Badge variant="outline">{post.version}</Badge> : null}
                  {post.pinned ? <Badge variant="gold">Pinned</Badge> : null}
                  <Badge variant="outline">{formatFirestoreDate(post.publishedAt, "recently")}</Badge>
                </div>
                <h2 className={cn("mt-4 font-display text-4xl font-semibold", darkStyle ? "text-[#fff8ec]" : "text-[var(--foreground)]")}>{post.title}</h2>
                <p className={cn("mt-3 text-sm leading-7", darkStyle ? "text-[#d8cbb3]" : "text-[var(--muted)]")}>{post.summary}</p>
                {post.tags.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.tags.map((tag) => <Badge key={tag} variant="soft">#{tag}</Badge>)}
                  </div>
                ) : null}
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
