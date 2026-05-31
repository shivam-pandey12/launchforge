import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/public-pages/share";
import { loadPublicSitemapEntries } from "@/lib/public-pages/metadata";
import { helpArticles } from "@/lib/help/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const marketing: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/pricing"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/demo/launchforge"), lastModified: now, changeFrequency: "monthly", priority: 0.72 },
    { url: absoluteUrl("/help"), lastModified: now, changeFrequency: "monthly", priority: 0.68 },
    ...helpArticles.map((article) => ({
      url: absoluteUrl(`/help/${article.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.56
    })),
    { url: absoluteUrl("/legal/privacy"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/legal/terms"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/legal/refund"), lastModified: now, changeFrequency: "monthly", priority: 0.4 }
  ];

  const publicEntries = await loadPublicSitemapEntries();
  return [
    ...marketing,
    ...publicEntries.map((entry) => ({
      url: entry.url,
      lastModified: entry.lastModified || now,
      changeFrequency: "weekly" as const,
      priority: entry.url.includes("/updates/") ? 0.58 : 0.7
    }))
  ];
}
