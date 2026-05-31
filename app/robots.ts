import type { MetadataRoute } from "next";
import { absoluteUrl, getSiteUrl } from "@/lib/public-pages/share";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing", "/contact", "/legal", "/help", "/demo/launchforge", "/launch"],
      disallow: ["/dashboard", "/admin", "/api", "/invite", "/review", "/login", "/signup", "/forgot-password"]
    },
    sitemap: absoluteUrl("/sitemap.xml", getSiteUrl())
  };
}
