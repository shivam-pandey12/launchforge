import type { Timestamp } from "firebase/firestore";

export const typographyStyles = [
  "Editorial Serif",
  "Clean Sans",
  "Premium Mixed",
  "Bold Startup",
  "Minimal",
  "Playful",
  "Cinematic"
] as const;

export const visualStyles = [
  "Ivory Premium",
  "Midnight Gold",
  "Glass Startup",
  "Founder Minimal",
  "Game Launch",
  "Creator Pop",
  "Clean Tool",
  "Editorial Launch"
] as const;

export const brandTones = [
  "Premium",
  "Professional",
  "Playful",
  "Bold",
  "Minimal",
  "Cinematic",
  "Friendly",
  "Gen Z",
  "Elegant"
] as const;

export const brandAssetTypes = [
  "Landing",
  "Dashboard",
  "Feature",
  "Mobile",
  "Poster",
  "Other"
] as const;

export type TypographyStyle = (typeof typographyStyles)[number];
export type VisualStyle = (typeof visualStyles)[number];
export type BrandTone = (typeof brandTones)[number];
export type BrandAssetType = (typeof brandAssetTypes)[number];
export type BrandCompletionLevel = "Empty" | "Basic" | "Good" | "Strong" | "Complete";

export type BrandSocialLinks = {
  website: string;
  instagram: string;
  youtube: string;
  x: string;
  linkedin: string;
  github: string;
  productHunt: string;
  discord: string;
  supportEmail: string;
};

export type BrandAsset = {
  id: string;
  title: string;
  url: string;
  type: BrandAssetType;
  createdAt: string;
};

export type BrandVaultProfile = {
  projectId: string;
  ownerId: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  typographyStyle: TypographyStyle;
  visualStyle: VisualStyle;
  brandTone: BrandTone;
  defaultCta: string;
  defaultHashtags: string[];
  socialLinks: BrandSocialLinks;
  screenshots: BrandAsset[];
  taglineVariants: string[];
  longDescription: string;
  brandNotes: string;
  completionScore: number;
  completionLevel: BrandCompletionLevel;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type BrandVaultFormValues = Omit<
  BrandVaultProfile,
  "completionScore" | "completionLevel" | "createdAt" | "updatedAt"
>;

