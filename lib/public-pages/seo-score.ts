export type PublicSeoLevel = "Incomplete" | "Basic" | "Good" | "Share Ready";

export type PublicSeoScoreInput = {
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string;
  logoUrl?: string;
  publicUrl?: string;
  publicCta?: string;
  publicDescription?: string;
};

export type PublicSeoScore = {
  score: number;
  level: PublicSeoLevel;
  missing: string[];
};

export function getPublicSeoLevel(score: number): PublicSeoLevel {
  if (score >= 86) return "Share Ready";
  if (score >= 61) return "Good";
  if (score >= 31) return "Basic";
  return "Incomplete";
}

export function calculatePublicSeoScore(input: PublicSeoScoreInput | null | undefined, publishedPostCount = 0): PublicSeoScore {
  const page = input || {};
  const checks = [
    { label: "SEO title", points: 20, ready: Boolean(page.seoTitle?.trim()) },
    { label: "SEO description", points: 20, ready: Boolean(page.seoDescription?.trim()) },
    { label: "OG image or logo", points: 20, ready: Boolean(page.ogImageUrl?.trim() || page.logoUrl?.trim()) },
    { label: "CTA and public URL", points: 15, ready: Boolean(page.publicUrl?.trim() && page.publicCta?.trim()) },
    { label: "Public description", points: 15, ready: Boolean(page.publicDescription?.trim()) },
    { label: "Published update", points: 10, ready: publishedPostCount > 0 }
  ];
  const score = checks.reduce((total, check) => total + (check.ready ? check.points : 0), 0);

  return {
    score,
    level: getPublicSeoLevel(score),
    missing: checks.filter((check) => !check.ready).map((check) => check.label)
  };
}
