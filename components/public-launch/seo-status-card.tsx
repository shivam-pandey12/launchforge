import { Badge } from "@/components/ui/badge";
import { calculatePublicSeoScore, type PublicSeoScoreInput } from "@/lib/public-pages/seo-score";

export function SeoStatusCard({
  page,
  publishedPostCount,
  title = "Public SEO & Share"
}: {
  page: PublicSeoScoreInput | null | undefined;
  publishedPostCount: number;
  title?: string;
}) {
  const score = calculatePublicSeoScore(page, publishedPostCount);

  return (
    <div className="rounded-[1.25rem] border border-[rgba(185,155,85,0.24)] bg-[rgba(255,248,236,0.84)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">{title}</p>
          <h3 className="mt-2 font-display text-3xl font-semibold text-[var(--foreground)]">{score.score}/100</h3>
        </div>
        <Badge variant={score.level === "Share Ready" ? "gold" : score.level === "Incomplete" ? "outline" : "soft"}>
          {score.level}
        </Badge>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[rgba(203,185,146,0.34)]">
        <div className="h-full rounded-full bg-[var(--gold-soft)]" style={{ width: `${score.score}%` }} />
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
        {score.missing.length ? `Missing: ${score.missing.slice(0, 3).join(", ")}${score.missing.length > 3 ? "..." : ""}` : "This page is ready for cleaner social sharing."}
      </p>
    </div>
  );
}
