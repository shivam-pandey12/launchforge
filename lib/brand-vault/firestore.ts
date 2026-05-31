import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  type DocumentData
} from "firebase/firestore";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { calculateBrandCompletion } from "./scoring";
import {
  brandAssetTypes,
  brandTones,
  typographyStyles,
  visualStyles,
  type BrandAsset,
  type BrandAssetType,
  type BrandSocialLinks,
  type BrandTone,
  type BrandVaultFormValues,
  type BrandVaultProfile,
  type TypographyStyle,
  type VisualStyle
} from "./types";
import { defaultBrandSocialLinks } from "./defaults";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safeOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

function safeStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
}

function safeSocialLinks(value: unknown): BrandSocialLinks {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    website: String(data.website || ""),
    instagram: String(data.instagram || ""),
    youtube: String(data.youtube || ""),
    x: String(data.x || ""),
    linkedin: String(data.linkedin || ""),
    github: String(data.github || ""),
    productHunt: String(data.productHunt || ""),
    discord: String(data.discord || ""),
    supportEmail: String(data.supportEmail || "")
  };
}

function safeAssets(value: unknown): BrandAsset[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      const data = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
      return {
        id: String(data.id || cryptoSafeId()),
        title: String(data.title || ""),
        url: String(data.url || ""),
        type: safeOption<BrandAssetType>(data.type, brandAssetTypes, "Other"),
        createdAt: String(data.createdAt || new Date().toISOString())
      };
    })
    .filter((item) => item.title.trim() || item.url.trim());
}

function cryptoSafeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeBrandProfile(data: DocumentData): BrandVaultProfile {
  const draft: BrandVaultFormValues = {
    projectId: String(data.projectId || ""),
    ownerId: String(data.ownerId || ""),
    logoUrl: String(data.logoUrl || ""),
    primaryColor: String(data.primaryColor || "#11100D"),
    secondaryColor: String(data.secondaryColor || "#F7F1E6"),
    accentColor: String(data.accentColor || "#D6B76A"),
    backgroundColor: String(data.backgroundColor || "#FFF8EC"),
    textColor: String(data.textColor || "#111111"),
    typographyStyle: safeOption<TypographyStyle>(data.typographyStyle, typographyStyles, "Premium Mixed"),
    visualStyle: safeOption<VisualStyle>(data.visualStyle, visualStyles, "Ivory Premium"),
    brandTone: safeOption<BrandTone>(data.brandTone, brandTones, "Premium"),
    defaultCta: String(data.defaultCta || "Visit project"),
    defaultHashtags: safeStringArray(data.defaultHashtags),
    socialLinks: {
      ...defaultBrandSocialLinks,
      ...safeSocialLinks(data.socialLinks)
    },
    screenshots: safeAssets(data.screenshots),
    taglineVariants: safeStringArray(data.taglineVariants),
    longDescription: String(data.longDescription || ""),
    brandNotes: String(data.brandNotes || "")
  };
  const completion = calculateBrandCompletion(draft);

  return {
    ...draft,
    completionScore: Number(data.completionScore ?? completion.completionScore),
    completionLevel: data.completionLevel || completion.completionLevel,
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt)
  };
}

export async function getBrandProfile(projectId: string) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const snapshot = await getDoc(doc(db, "projects", projectId, "brandVault", "profile"));
  return snapshot.exists() ? normalizeBrandProfile(snapshot.data()) : null;
}

export async function saveBrandProfile(values: BrandVaultFormValues) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const profileRef = doc(db, "projects", values.projectId, "brandVault", "profile");
  const existing = await getDoc(profileRef);
  const completion = calculateBrandCompletion(values);

  await setDoc(
    profileRef,
    {
      ...values,
      ...completion,
      createdAt: existing.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

