import type { BrandCompletionLevel, BrandVaultFormValues, BrandVaultProfile } from "./types";

type BrandScoringInput = BrandVaultFormValues | BrandVaultProfile;

function hasValue(value: string) {
  return value.trim().length > 0;
}

export function getBrandCompletionLevel(score: number): BrandCompletionLevel {
  if (score <= 30) return "Empty";
  if (score <= 55) return "Basic";
  if (score <= 75) return "Good";
  if (score <= 90) return "Strong";
  return "Complete";
}

export function calculateBrandCompletion(profile: BrandScoringInput) {
  let score = 0;

  if (hasValue(profile.logoUrl)) score += 15;
  if (hasValue(profile.primaryColor)) score += 10;
  if (hasValue(profile.secondaryColor)) score += 8;
  if (hasValue(profile.accentColor)) score += 8;
  if (hasValue(profile.backgroundColor)) score += 6;
  if (hasValue(profile.textColor)) score += 6;
  if (hasValue(profile.brandTone)) score += 10;
  if (hasValue(profile.visualStyle)) score += 10;
  if (hasValue(profile.typographyStyle)) score += 8;
  if (hasValue(profile.defaultCta)) score += 7;
  if (profile.defaultHashtags.length >= 3) score += 6;
  if (profile.taglineVariants.length >= 1) score += 6;

  const completionScore = Math.min(score, 100);
  return {
    completionScore,
    completionLevel: getBrandCompletionLevel(completionScore)
  };
}

