export const fallbackSiteUrl = "https://launchforge.mhhorizon.com";
export const fallbackOgImagePath = "/launchforge-og.png";

export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || fallbackSiteUrl).replace(/\/+$/, "");
}

export function absoluteUrl(path: string, origin = getSiteUrl()) {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${origin.replace(/\/+$/, "")}${normalizedPath}`;
}

export function truncateMeta(value: string, maxLength: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, Math.max(0, maxLength - 1)).trim()}…`;
}

export function buildShareUrls(url: string, title: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return {
    x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
  };
}
