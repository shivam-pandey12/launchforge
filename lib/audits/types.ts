import type { Timestamp } from "firebase/firestore";
import type { AuditErrorCode } from "./errors";

export const auditStatuses = ["Running", "Completed", "Failed"] as const;
export const auditLevels = ["Poor", "Needs Work", "Decent", "Strong", "Excellent"] as const;
export const auditCheckStatuses = ["Pass", "Warning", "Fail", "Unknown"] as const;
export const auditSeverities = ["Critical", "High", "Medium", "Low", "Info"] as const;

export type AuditStatus = (typeof auditStatuses)[number];
export type AuditLevel = (typeof auditLevels)[number];
export type AuditCheckStatus = (typeof auditCheckStatuses)[number];
export type AuditSeverity = (typeof auditSeverities)[number];

export type AuditCheckKey =
  | "reachable"
  | "https"
  | "statusOk"
  | "title"
  | "metaDescription"
  | "canonical"
  | "favicon"
  | "viewport"
  | "openGraph"
  | "twitterCard"
  | "robotsTxt"
  | "sitemapXml"
  | "privacyPage"
  | "termsPage"
  | "contactPage"
  | "refundPage"
  | "headingStructure"
  | "imageAltCoverage"
  | "brokenInternalLinks"
  | "externalLinks";

export type AuditCheck = {
  key: AuditCheckKey;
  label: string;
  status: AuditCheckStatus;
  score: number;
  maxScore: number;
  severity: AuditSeverity;
  message: string;
  details: string;
  evidence?: string[];
};

export type AuditIssue = {
  id: string;
  title: string;
  description: string;
  severity: AuditSeverity;
  category: string;
  relatedCheckKey: AuditCheckKey;
};

export type AuditRecommendation = {
  id: string;
  title: string;
  description: string;
  priority: number;
  category: string;
  actionLabel: string;
};

export type AuditTechnical = {
  finalUrl: string;
  httpStatus: number;
  contentType: string;
  responseTimeMs: number;
  redirects: string[];
  checkedLinksCount: number;
  brokenLinksCount: number;
  brokenLinks: string[];
  titleText: string;
  metaDescriptionLength: number;
  openGraphTagsFound: string[];
  twitterCardFound: boolean;
  robotsStatus: number;
  sitemapStatus: number;
  imageAltCoverage: number;
  scannedAt: string;
  userAgent: string;
};

export type WebsiteAudit = {
  id: string;
  projectId: string;
  ownerId: string;
  websiteUrl: string;
  normalizedUrl: string;
  status: AuditStatus;
  auditScore: number;
  auditLevel: AuditLevel;
  startedAt: Timestamp | null;
  completedAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  summary: string;
  checks: Record<AuditCheckKey, AuditCheck>;
  issues: AuditIssue[];
  recommendations: AuditRecommendation[];
  technical: AuditTechnical;
  errorMessage: string;
};

export type AuditRunResponse = {
  ok: true;
  auditId: string;
  status: AuditStatus;
  auditScore: number;
  auditLevel: AuditLevel;
  errorMessage?: string;
};

export type AuditRunErrorResponse = {
  ok: false;
  errorCode: AuditErrorCode;
  errorMessage: string;
};

export const checkWeights: Record<AuditCheckKey, number> = {
  reachable: 8,
  https: 10,
  statusOk: 5,
  title: 8,
  metaDescription: 8,
  canonical: 4,
  favicon: 5,
  viewport: 8,
  openGraph: 8,
  twitterCard: 5,
  robotsTxt: 5,
  sitemapXml: 5,
  privacyPage: 3,
  termsPage: 3,
  contactPage: 3,
  refundPage: 1,
  headingStructure: 3,
  imageAltCoverage: 3,
  brokenInternalLinks: 5,
  externalLinks: 0
};

export const auditCheckLabels: Record<AuditCheckKey, string> = {
  reachable: "Homepage reachable",
  https: "HTTPS enabled",
  statusOk: "Healthy HTTP status",
  title: "SEO title",
  metaDescription: "Meta description",
  canonical: "Canonical URL",
  favicon: "Favicon",
  viewport: "Mobile viewport",
  openGraph: "Open Graph preview",
  twitterCard: "Twitter/X card",
  robotsTxt: "robots.txt",
  sitemapXml: "sitemap.xml",
  privacyPage: "Privacy page",
  termsPage: "Terms page",
  contactPage: "Contact page",
  refundPage: "Refund page",
  headingStructure: "Heading structure",
  imageAltCoverage: "Image alt coverage",
  brokenInternalLinks: "Internal links",
  externalLinks: "External links"
};
