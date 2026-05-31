import type { LaunchProject } from "@/types/project";
import type { BrandSocialLinks, BrandVaultFormValues } from "./types";

export const defaultBrandSocialLinks: BrandSocialLinks = {
  website: "",
  instagram: "",
  youtube: "",
  x: "",
  linkedin: "",
  github: "",
  productHunt: "",
  discord: "",
  supportEmail: ""
};

export function createDefaultBrandProfile(project: LaunchProject): BrandVaultFormValues {
  return {
    projectId: project.id,
    ownerId: project.ownerId,
    logoUrl: "",
    primaryColor: "#11100D",
    secondaryColor: "#F7F1E6",
    accentColor: "#D6B76A",
    backgroundColor: "#FFF8EC",
    textColor: "#111111",
    typographyStyle: "Premium Mixed",
    visualStyle: "Ivory Premium",
    brandTone: "Premium",
    defaultCta: "Visit project",
    defaultHashtags: [],
    socialLinks: {
      ...defaultBrandSocialLinks,
      website: project.websiteUrl || ""
    },
    screenshots: [],
    taglineVariants: project.tagline ? [project.tagline] : [],
    longDescription: project.description || "",
    brandNotes: ""
  };
}

