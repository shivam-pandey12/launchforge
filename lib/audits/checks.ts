import { load } from "cheerio";
import { boundedFetch, auditUserAgent, type BoundedFetchResult } from "./fetch";
import { calculateAuditScore, getAuditLevel, getAuditSummary } from "./scoring";
import {
  auditCheckLabels,
  checkWeights,
  type AuditCheck,
  type AuditCheckKey,
  type AuditIssue,
  type AuditRecommendation,
  type AuditSeverity,
  type AuditTechnical
} from "./types";
import { sameOriginLink } from "./url-safety";
import { generateAuditRecommendations } from "./recommendations";

type CheckInput = {
  key: AuditCheckKey;
  status: AuditCheck["status"];
  severity?: AuditSeverity;
  message: string;
  details?: string;
  evidence?: string[];
  scoreRatio?: number;
};

function buildCheck({ key, status, severity = "Medium", message, details = "", evidence = [], scoreRatio }: CheckInput): AuditCheck {
  const maxScore = checkWeights[key];
  const ratio =
    scoreRatio ??
    (status === "Pass" ? 1 : status === "Warning" ? 0.45 : status === "Unknown" ? 0 : 0);

  return {
    key,
    label: auditCheckLabels[key],
    status,
    severity,
    message,
    details,
    evidence: evidence.slice(0, 12),
    score: Math.round(maxScore * ratio),
    maxScore
  };
}

function issueFromCheck(check: AuditCheck): AuditIssue | null {
  if (check.status === "Pass" || check.status === "Unknown" || check.key === "externalLinks") {
    return null;
  }

  return {
    id: `${check.key}-${check.status.toLowerCase()}`,
    title: check.label,
    description: check.message,
    severity: check.severity,
    category: check.key,
    relatedCheckKey: check.key
  };
}

async function safePathCheck(origin: string, paths: string[]) {
  for (const path of paths) {
    try {
      const result = await boundedFetch(new URL(path, origin).toString(), {
        maxBytes: 40_000,
        timeoutMs: 5000,
        maxRedirects: 2
      });
      if (result.status >= 200 && result.status < 400) {
        return { found: true, path, status: result.status };
      }
    } catch {
      // Missing optional pages should become warnings, not failed audits.
    }
  }

  return { found: false, path: "", status: 0 };
}

async function checkRobots(origin: string) {
  try {
    const result = await boundedFetch(new URL("/robots.txt", origin).toString(), {
      maxBytes: 80_000,
      timeoutMs: 5000,
      maxRedirects: 2
    });
    return { found: result.status >= 200 && result.status < 400, status: result.status };
  } catch {
    return { found: false, status: 0 };
  }
}

async function checkSitemap(origin: string) {
  for (const path of ["/sitemap.xml", "/sitemap_index.xml"]) {
    try {
      const result = await boundedFetch(new URL(path, origin).toString(), {
        maxBytes: 160_000,
        timeoutMs: 5000,
        maxRedirects: 2
      });
      if (result.status >= 200 && result.status < 400) return { found: true, status: result.status, path };
    } catch {
      // Continue to the next common sitemap path.
    }
  }

  return { found: false, status: 0, path: "/sitemap.xml" };
}

function collectInternalLinks(html: string, finalUrl: string) {
  const $ = load(html);
  const seen = new Set<string>();

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    const sameOrigin = sameOriginLink(finalUrl, href);
    if (!sameOrigin) return;
    const clean = new URL(sameOrigin);
    clean.hash = "";
    seen.add(clean.toString());
  });

  return [...seen].filter((href) => href !== finalUrl).slice(0, 15);
}

async function checkInternalLinks(links: string[]) {
  const brokenLinks: string[] = [];

  for (const href of links) {
    try {
      const result = await boundedFetch(href, {
        maxBytes: 20_000,
        timeoutMs: 5000,
        maxRedirects: 2
      });
      if (result.status >= 400) brokenLinks.push(`${href} (${result.status})`);
    } catch {
      brokenLinks.push(href);
    }
  }

  return { broken: brokenLinks.length, brokenLinks: brokenLinks.slice(0, 5) };
}

export async function runWebsiteAudit(normalizedUrl: string) {
  const homepage = await boundedFetch(normalizedUrl);
  const finalUrl = homepage.url;
  const origin = new URL(finalUrl).origin;
  const $ = load(homepage.text);

  const title = $("title").first().text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim() || "";
  const canonical = $('link[rel="canonical"]').attr("href")?.trim() || "";
  const viewport = $('meta[name="viewport"]').attr("content")?.trim() || "";
  const favicon = $('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').first().attr("href") || "";
  const ogTitle = $('meta[property="og:title"]').attr("content")?.trim() || "";
  const ogDescription = $('meta[property="og:description"]').attr("content")?.trim() || "";
  const ogImage = $('meta[property="og:image"]').attr("content")?.trim() || "";
  const twitterCard = $('meta[name="twitter:card"]').attr("content")?.trim() || "";
  const h1Count = $("h1").length;
  const imageCount = $("img").length;
  const imagesWithAlt = $("img[alt]").filter((_, element) => Boolean($(element).attr("alt")?.trim())).length;
  const altRatio = imageCount > 0 ? imagesWithAlt / imageCount : 1;
  const internalLinks = collectInternalLinks(homepage.text, finalUrl);
  const [robots, sitemap, privacy, terms, contact, refund, internalLinkResult] = await Promise.all([
    checkRobots(origin),
    checkSitemap(origin),
    safePathCheck(origin, ["/privacy", "/privacy-policy", "/legal/privacy"]),
    safePathCheck(origin, ["/terms", "/terms-of-service", "/legal/terms"]),
    safePathCheck(origin, ["/contact", "/support", "/help"]),
    safePathCheck(origin, ["/refund", "/refund-policy", "/legal/refund"]),
    checkInternalLinks(internalLinks)
  ]);
  const robotsFound = robots.found;
  const sitemapFound = sitemap.found;
  const brokenLinks = internalLinkResult.broken;

  const externalLinkCount = $('a[href^="http"]').filter((_, element) => {
    const href = $(element).attr("href") || "";
    try {
      return new URL(href, finalUrl).origin !== origin;
    } catch {
      return false;
    }
  }).length;

  const checks: AuditCheck[] = [
    buildCheck({
      key: "reachable",
      status: "Pass",
      severity: "Critical",
      message: "The homepage responded to a bounded server request.",
      details: `Final URL: ${finalUrl}`,
      evidence: [`HTTP ${homepage.status}`, `${homepage.responseTimeMs}ms response`, `Content type: ${homepage.contentType || "unknown"}`]
    }),
    buildCheck({
      key: "statusOk",
      status: homepage.ok ? "Pass" : "Fail",
      severity: "Critical",
      message: homepage.ok ? `HTTP ${homepage.status} looks healthy.` : `The homepage returned HTTP ${homepage.status}.`,
      details: "LaunchForge checks public response status only.",
      evidence: [`Status: ${homepage.status}`, `Redirects: ${homepage.redirects.length}`]
    }),
    buildCheck({
      key: "https",
      status: finalUrl.startsWith("https://") ? "Pass" : "Fail",
      severity: "High",
      message: finalUrl.startsWith("https://") ? "The final audited URL uses HTTPS." : "The final audited URL does not use HTTPS.",
      details: finalUrl
    }),
    buildCheck({
      key: "title",
      status: title.length >= 10 && title.length <= 80 ? "Pass" : title ? "Warning" : "Fail",
      severity: "High",
      message: title ? "A page title is present." : "No SEO title was found.",
      details: title || "Missing title",
      evidence: title ? [`Title length: ${title.length}`, title.slice(0, 120)] : ["Title tag missing"],
      scoreRatio: title.length >= 10 && title.length <= 80 ? 1 : title ? 0.55 : 0
    }),
    buildCheck({
      key: "metaDescription",
      status: description.length >= 60 && description.length <= 180 ? "Pass" : description ? "Warning" : "Fail",
      severity: "High",
      message: description ? "A meta description is present." : "No meta description was found.",
      details: description || "Missing meta description",
      evidence: [`Description length: ${description.length}`],
      scoreRatio: description.length >= 60 && description.length <= 180 ? 1 : description ? 0.5 : 0
    }),
    buildCheck({
      key: "canonical",
      status: canonical ? "Pass" : "Warning",
      severity: "Low",
      message: canonical ? "Canonical URL is declared." : "No canonical URL was found.",
      details: canonical || "Missing canonical link"
    }),
    buildCheck({
      key: "favicon",
      status: favicon ? "Pass" : "Warning",
      severity: "Low",
      message: favicon ? "A favicon or app icon is declared." : "No favicon link was found.",
      details: favicon || "Missing icon"
    }),
    buildCheck({
      key: "viewport",
      status: viewport.includes("width=device-width") ? "Pass" : viewport ? "Warning" : "Fail",
      severity: "High",
      message: viewport.includes("width=device-width") ? "Mobile viewport is configured." : "Mobile viewport metadata needs attention.",
      details: viewport || "Missing viewport"
    }),
    buildCheck({
      key: "openGraph",
      status: ogTitle && ogDescription && ogImage ? "Pass" : ogTitle || ogDescription || ogImage ? "Warning" : "Fail",
      severity: "High",
      message: ogTitle && ogDescription && ogImage ? "Open Graph preview fields are present." : "Open Graph preview fields are incomplete.",
      details: `title: ${Boolean(ogTitle)}, description: ${Boolean(ogDescription)}, image: ${Boolean(ogImage)}`,
      evidence: [
        ogTitle ? "og:title found" : "og:title missing",
        ogDescription ? "og:description found" : "og:description missing",
        ogImage ? "og:image found" : "og:image missing"
      ],
      scoreRatio: ogTitle && ogDescription && ogImage ? 1 : ogTitle || ogDescription || ogImage ? 0.45 : 0
    }),
    buildCheck({
      key: "twitterCard",
      status: twitterCard ? "Pass" : "Warning",
      severity: "Medium",
      message: twitterCard ? "Twitter/X card metadata is present." : "Twitter/X card metadata was not found.",
      details: twitterCard || "Missing twitter:card"
    }),
    buildCheck({
      key: "robotsTxt",
      status: robotsFound ? "Pass" : "Warning",
      severity: "Medium",
      message: robotsFound ? "robots.txt responded successfully." : "robots.txt was not found at the standard path.",
      details: `${origin}/robots.txt`,
      evidence: [`robots.txt status: ${robots.status || "not found"}`]
    }),
    buildCheck({
      key: "sitemapXml",
      status: sitemapFound ? "Pass" : "Warning",
      severity: "Medium",
      message: sitemapFound ? "A sitemap responded successfully." : "No sitemap was found at common paths.",
      details: `${origin}/sitemap.xml`,
      evidence: [`sitemap status: ${sitemap.status || "not found"}`, `checked path: ${sitemap.path}`]
    }),
    buildCheck({
      key: "privacyPage",
      status: privacy.found ? "Pass" : "Warning",
      severity: "Medium",
      message: privacy.found ? "Privacy page appears reachable." : "A privacy page was not found at common paths.",
      details: privacy.path || "Checked /privacy, /privacy-policy, /legal/privacy"
    }),
    buildCheck({
      key: "termsPage",
      status: terms.found ? "Pass" : "Warning",
      severity: "Medium",
      message: terms.found ? "Terms page appears reachable." : "A terms page was not found at common paths.",
      details: terms.path || "Checked /terms, /terms-of-service, /legal/terms"
    }),
    buildCheck({
      key: "contactPage",
      status: contact.found ? "Pass" : "Warning",
      severity: "Medium",
      message: contact.found ? "Contact/support page appears reachable." : "A contact/support page was not found at common paths.",
      details: contact.path || "Checked /contact, /support, /help"
    }),
    buildCheck({
      key: "refundPage",
      status: refund.found ? "Pass" : "Warning",
      severity: "Low",
      message: refund.found ? "Refund page appears reachable." : "Refund page was not found at common paths.",
      details: refund.path || "Only required if the project accepts payments."
    }),
    buildCheck({
      key: "headingStructure",
      status: h1Count === 1 ? "Pass" : h1Count > 1 ? "Warning" : "Fail",
      severity: "Medium",
      message: h1Count === 1 ? "The page has one clear H1." : `The page has ${h1Count} H1 headings.`,
      details: "LaunchForge checks heading count only, not visual hierarchy."
    }),
    buildCheck({
      key: "imageAltCoverage",
      status: altRatio >= 0.8 ? "Pass" : altRatio >= 0.5 ? "Warning" : "Fail",
      severity: "Medium",
      message: imageCount === 0 ? "No images were found on the homepage." : `${imagesWithAlt}/${imageCount} images have meaningful alt text.`,
      details: "Alt coverage is a public HTML signal.",
      evidence: [`Alt coverage: ${Math.round(altRatio * 100)}%`, `${imagesWithAlt}/${imageCount} images with alt text`],
      scoreRatio: altRatio >= 0.8 ? 1 : altRatio >= 0.5 ? 0.45 : 0
    }),
    buildCheck({
      key: "brokenInternalLinks",
      status: brokenLinks === 0 ? "Pass" : brokenLinks <= 2 ? "Warning" : "Fail",
      severity: brokenLinks > 2 ? "High" : "Medium",
      message: brokenLinks === 0 ? "No broken internal links were found in the limited sample." : `${brokenLinks} broken links found in a limited sample.`,
      details: `Checked ${internalLinks.length} same-origin links.`,
      evidence: internalLinkResult.brokenLinks
    }),
    buildCheck({
      key: "externalLinks",
      status: "Pass",
      severity: "Info",
      message: `${externalLinkCount} external links were found.`,
      details: "External link count is informational and does not affect score."
    })
  ];

  const auditScore = calculateAuditScore(checks);
  const issues = checks.map(issueFromCheck).filter((issue): issue is AuditIssue => Boolean(issue));
  const criticalIssues = issues.filter((issue) => issue.severity === "Critical" || issue.severity === "High").length;
  const recommendations: AuditRecommendation[] = generateAuditRecommendations(checks, issues);
  const technical: AuditTechnical = {
    finalUrl,
    httpStatus: homepage.status,
    contentType: homepage.contentType,
    responseTimeMs: homepage.responseTimeMs,
    redirects: homepage.redirects,
    checkedLinksCount: internalLinks.length,
    brokenLinksCount: brokenLinks,
    brokenLinks: internalLinkResult.brokenLinks,
    titleText: title,
    metaDescriptionLength: description.length,
    openGraphTagsFound: [
      ...(ogTitle ? ["og:title"] : []),
      ...(ogDescription ? ["og:description"] : []),
      ...(ogImage ? ["og:image"] : [])
    ],
    twitterCardFound: Boolean(twitterCard),
    robotsStatus: robots.status,
    sitemapStatus: sitemap.status,
    imageAltCoverage: Math.round(altRatio * 100),
    scannedAt: new Date().toISOString(),
    userAgent: auditUserAgent
  };

  return {
    homepage,
    finalUrl,
    auditScore,
    auditLevel: getAuditLevel(auditScore),
    summary: getAuditSummary(auditScore, criticalIssues),
    checks: Object.fromEntries(checks.map((check) => [check.key, check])) as Record<AuditCheckKey, AuditCheck>,
    issues,
    recommendations,
    technical
  };
}

export function createFailedAuditResult(errorMessage: string, normalizedUrl: string): {
  auditScore: number;
  auditLevel: ReturnType<typeof getAuditLevel>;
  summary: string;
  checks: Record<AuditCheckKey, AuditCheck>;
  issues: AuditIssue[];
  recommendations: AuditRecommendation[];
  technical: AuditTechnical;
  homepage: BoundedFetchResult | null;
} {
  const checks = Object.keys(checkWeights).map((key) =>
    buildCheck({
      key: key as AuditCheckKey,
      status: key === "reachable" ? "Fail" : "Unknown",
      severity: key === "reachable" ? "Critical" : "Info",
      message: key === "reachable" ? errorMessage : "This check could not run because the homepage was unreachable.",
      details: normalizedUrl,
      scoreRatio: 0
    })
  );
  const issue: AuditIssue = {
    id: "reachable-failed",
    title: "Website could not be reached",
    description: errorMessage,
    severity: "Critical",
    category: "Reachability",
    relatedCheckKey: "reachable"
  };

  return {
    auditScore: 0,
    auditLevel: getAuditLevel(0),
    summary: "LaunchForge could not complete the audit because the website could not be reached safely.",
    checks: Object.fromEntries(checks.map((check) => [check.key, check])) as Record<AuditCheckKey, AuditCheck>,
    issues: [issue],
    recommendations: generateAuditRecommendations(checks, [issue]),
    technical: {
      finalUrl: normalizedUrl,
      httpStatus: 0,
      contentType: "",
      responseTimeMs: 0,
      redirects: [],
      checkedLinksCount: 0,
      brokenLinksCount: 0,
      brokenLinks: [],
      titleText: "",
      metaDescriptionLength: 0,
      openGraphTagsFound: [],
      twitterCardFound: false,
      robotsStatus: 0,
      sitemapStatus: 0,
      imageAltCoverage: 0,
      scannedAt: new Date().toISOString(),
      userAgent: auditUserAgent
    },
    homepage: null
  };
}
