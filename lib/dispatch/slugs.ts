export function cleanSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function shortSuffix() {
  return Math.random().toString(36).slice(2, 8);
}

export function generateDispatchSlug(value: string, fallback = "update") {
  const base = cleanSlug(value) || fallback;
  return `${base}-${shortSuffix()}`;
}

export function validatePublicSlug(slug: string) {
  const trimmed = slug.trim();

  if (trimmed.length < 3) {
    return "Public slug must be at least 3 characters.";
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmed)) {
    return "Use lowercase letters, numbers, and single hyphens only.";
  }

  return null;
}

export function normalizeSlugInput(value: string) {
  return cleanSlug(value).slice(0, 80);
}
