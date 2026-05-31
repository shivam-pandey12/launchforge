import type { AuditCheck, AuditIssue, AuditRecommendation } from "./types";

const checkActions: Partial<Record<AuditCheck["key"], Omit<AuditRecommendation, "id">>> = {
  reachable: {
    title: "Make the homepage reachable before launch",
    description: "Launch visitors, social previews, and search crawlers need a stable public homepage.",
    priority: 1,
    category: "Reachability",
    actionLabel: "Fix hosting or DNS"
  },
  https: {
    title: "Move the launch URL to HTTPS",
    description: "HTTPS protects visitors and is expected by browsers, search engines, and launch communities.",
    priority: 1,
    category: "Security",
    actionLabel: "Enable HTTPS"
  },
  statusOk: {
    title: "Fix the public HTTP status",
    description: "A launch page should return a healthy 2xx response rather than an error or blocked response.",
    priority: 1,
    category: "Reachability",
    actionLabel: "Fix response status"
  },
  title: {
    title: "Improve the homepage SEO title",
    description: "A clear title helps search results, browser tabs, and social previews explain the project quickly.",
    priority: 2,
    category: "SEO",
    actionLabel: "Update title"
  },
  metaDescription: {
    title: "Add a stronger meta description",
    description: "A concise meta description helps people understand the project before clicking.",
    priority: 2,
    category: "SEO",
    actionLabel: "Add meta description"
  },
  viewport: {
    title: "Add mobile viewport metadata",
    description: "Most launch traffic arrives on phones, so the page needs mobile viewport setup.",
    priority: 2,
    category: "Mobile",
    actionLabel: "Fix viewport"
  },
  openGraph: {
    title: "Complete social preview metadata",
    description: "Open Graph title, description, and image make shared links feel intentional.",
    priority: 2,
    category: "Social",
    actionLabel: "Add Open Graph tags"
  },
  robotsTxt: {
    title: "Add robots.txt",
    description: "A robots file gives crawlers a basic public indexing signal.",
    priority: 4,
    category: "SEO",
    actionLabel: "Create robots.txt"
  },
  sitemapXml: {
    title: "Add sitemap.xml",
    description: "A sitemap helps search engines discover key public pages.",
    priority: 4,
    category: "SEO",
    actionLabel: "Create sitemap"
  },
  privacyPage: {
    title: "Add a privacy page",
    description: "Privacy basics improve trust, especially when collecting user data or analytics.",
    priority: 3,
    category: "Trust",
    actionLabel: "Create privacy page"
  },
  termsPage: {
    title: "Add terms of service",
    description: "Terms help clarify how users can use the project.",
    priority: 3,
    category: "Legal",
    actionLabel: "Create terms page"
  },
  contactPage: {
    title: "Add a contact or support page",
    description: "Launch visitors need a reliable way to reach the maker or support team.",
    priority: 3,
    category: "Trust",
    actionLabel: "Add contact page"
  },
  headingStructure: {
    title: "Clean up heading structure",
    description: "A single clear H1 makes the launch page easier to parse for users and crawlers.",
    priority: 4,
    category: "Content",
    actionLabel: "Fix headings"
  },
  imageAltCoverage: {
    title: "Improve image alt text",
    description: "Alt text improves accessibility and helps launch visuals carry meaning.",
    priority: 4,
    category: "Accessibility",
    actionLabel: "Add alt text"
  },
  brokenInternalLinks: {
    title: "Fix broken internal links",
    description: "Broken navigation creates a poor first impression during launch.",
    priority: 2,
    category: "Quality",
    actionLabel: "Fix links"
  }
};

function severityRank(severity: AuditIssue["severity"]) {
  return { Critical: 1, High: 2, Medium: 3, Low: 4, Info: 5 }[severity];
}

export function generateAuditRecommendations(
  checks: AuditCheck[],
  issues: AuditIssue[]
): AuditRecommendation[] {
  const issueByKey = new Map(issues.map((issue) => [issue.relatedCheckKey, issue]));
  const recommendations = checks
    .filter((check) => check.status === "Fail" || check.status === "Warning")
    .map((check) => {
      const base = checkActions[check.key];
      if (!base) return null;

      return {
        id: `fix-${check.key}`,
        ...base
      };
    })
    .filter((item): item is AuditRecommendation => Boolean(item));

  return recommendations
    .sort((a, b) => {
      const aIssue = issueByKey.get(a.id.replace("fix-", "") as AuditCheck["key"]);
      const bIssue = issueByKey.get(b.id.replace("fix-", "") as AuditCheck["key"]);
      const aSeverity = aIssue ? severityRank(aIssue.severity) : 5;
      const bSeverity = bIssue ? severityRank(bIssue.severity) : 5;
      if (aSeverity !== bSeverity) return aSeverity - bSeverity;
      return a.priority - b.priority;
    })
    .slice(0, 8);
}
