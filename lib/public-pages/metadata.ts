import type { Metadata } from "next";
import type { DocumentData } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { absoluteUrl, fallbackOgImagePath, getSiteUrl, truncateMeta } from "@/lib/public-pages/share";

type PublicPageSeoData = {
  publicSlug: string;
  isPublic: boolean;
  disabledByAdmin: boolean;
  projectName: string;
  publicTitle: string;
  publicTagline: string;
  publicDescription: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  logoUrl: string;
  updatedAt: unknown;
};

type PublicPostSeoData = {
  slug: string;
  title: string;
  summary: string;
  coverImageUrl: string;
  updatedAt: unknown;
  publishedAt: unknown;
};

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function booleanValue(value: unknown) {
  return value === true;
}

function timestampToDate(value: unknown) {
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate() as Date;
  }
  return undefined;
}

function pageFromData(publicSlug: string, data: DocumentData): PublicPageSeoData {
  return {
    publicSlug: stringValue(data.publicSlug, publicSlug),
    isPublic: booleanValue(data.isPublic),
    disabledByAdmin: booleanValue(data.disabledByAdmin),
    projectName: stringValue(data.projectName, "LaunchForge project"),
    publicTitle: stringValue(data.publicTitle, stringValue(data.projectName, "Launch page")),
    publicTagline: stringValue(data.publicTagline),
    publicDescription: stringValue(data.publicDescription),
    seoTitle: stringValue(data.seoTitle),
    seoDescription: stringValue(data.seoDescription),
    ogImageUrl: stringValue(data.ogImageUrl),
    logoUrl: stringValue(data.logoUrl),
    updatedAt: data.updatedAt
  };
}

function postFromData(postSlug: string, data: DocumentData): PublicPostSeoData {
  return {
    slug: stringValue(data.slug, postSlug),
    title: stringValue(data.title, "Dispatch update"),
    summary: stringValue(data.summary),
    coverImageUrl: stringValue(data.coverImageUrl),
    updatedAt: data.updatedAt,
    publishedAt: data.publishedAt
  };
}

export async function getPublicPageForSeo(publicSlug: string) {
  try {
    const snapshot = await getAdminDb().collection("publicLaunchPages").doc(publicSlug).get();
    if (!snapshot.exists) return null;
    const page = pageFromData(publicSlug, snapshot.data() || {});
    return page.isPublic && !page.disabledByAdmin ? page : null;
  } catch {
    return null;
  }
}

export async function getPublicPostForSeo(publicSlug: string, postSlug: string) {
  try {
    const page = await getPublicPageForSeo(publicSlug);
    if (!page) return null;
    const snapshot = await getAdminDb().collection("publicLaunchPages").doc(publicSlug).collection("posts").doc(postSlug).get();
    if (!snapshot.exists) return null;
    return { page, post: postFromData(postSlug, snapshot.data() || {}) };
  } catch {
    return null;
  }
}

function noIndexMetadata(title: string, path: string): Metadata {
  return {
    title,
    description: "This LaunchForge public page is private, disabled, or no longer available.",
    alternates: { canonical: absoluteUrl(path) },
    robots: { index: false, follow: false }
  };
}

function imageFor(page: PublicPageSeoData, post?: PublicPostSeoData) {
  return absoluteUrl(post?.coverImageUrl || page.ogImageUrl || page.logoUrl || fallbackOgImagePath);
}

export async function buildLaunchPageMetadata(publicSlug: string): Promise<Metadata> {
  const path = `/launch/${publicSlug}`;
  const page = await getPublicPageForSeo(publicSlug);
  if (!page) return noIndexMetadata("Launch page unavailable", path);

  const title = truncateMeta(page.seoTitle || page.publicTitle || page.projectName, 70);
  const description = truncateMeta(page.seoDescription || page.publicDescription || page.publicTagline, 160);
  const url = absoluteUrl(path);
  const image = imageFor(page);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: "LaunchForge",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: `${page.projectName} launch page` }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image]
    }
  };
}

export async function buildUpdatesMetadata(publicSlug: string): Promise<Metadata> {
  const path = `/launch/${publicSlug}/updates`;
  const page = await getPublicPageForSeo(publicSlug);
  if (!page) return noIndexMetadata("Launch updates unavailable", path);

  const title = truncateMeta(`${page.publicTitle || page.projectName} updates`, 70);
  const description = truncateMeta(page.seoDescription || `Follow public updates from ${page.projectName}.`, 160);
  const url = absoluteUrl(path);
  const image = imageFor(page);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title, description, url, siteName: "LaunchForge", type: "website", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] }
  };
}

export async function buildPostMetadata(publicSlug: string, postSlug: string): Promise<Metadata> {
  const path = `/launch/${publicSlug}/updates/${postSlug}`;
  const result = await getPublicPostForSeo(publicSlug, postSlug);
  if (!result) return noIndexMetadata("Dispatch update unavailable", path);

  const { page, post } = result;
  const title = truncateMeta(post.title, 70);
  const description = truncateMeta(post.summary || page.seoDescription || page.publicDescription, 160);
  const url = absoluteUrl(path);
  const image = imageFor(page, post);
  const publishedTime = timestampToDate(post.publishedAt)?.toISOString();
  const modifiedTime = timestampToDate(post.updatedAt)?.toISOString();

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: page.projectName || "LaunchForge",
      type: "article",
      publishedTime,
      modifiedTime,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }]
    },
    twitter: { card: "summary_large_image", title, description, images: [image] }
  };
}

export async function loadPublicSitemapEntries() {
  try {
    const pagesSnapshot = await getAdminDb().collection("publicLaunchPages").where("isPublic", "==", true).get();
    const pages = pagesSnapshot.docs
      .map((snapshot) => pageFromData(snapshot.id, snapshot.data()))
      .filter((page) => page.isPublic && !page.disabledByAdmin);

    const entries: { url: string; lastModified?: Date }[] = [];
    for (const page of pages) {
      const pageUpdated = timestampToDate(page.updatedAt);
      entries.push({ url: absoluteUrl(`/launch/${page.publicSlug}`), lastModified: pageUpdated });
      entries.push({ url: absoluteUrl(`/launch/${page.publicSlug}/updates`), lastModified: pageUpdated });

      const postsSnapshot = await getAdminDb().collection("publicLaunchPages").doc(page.publicSlug).collection("posts").get();
      postsSnapshot.docs.forEach((snapshot) => {
        const post = postFromData(snapshot.id, snapshot.data());
        entries.push({
          url: absoluteUrl(`/launch/${page.publicSlug}/updates/${post.slug}`),
          lastModified: timestampToDate(post.updatedAt) || pageUpdated
        });
      });
    }

    return entries;
  } catch {
    return [];
  }
}

export { getSiteUrl };
