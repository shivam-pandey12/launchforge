import { getTemplateFor } from "./templates";
import { normalizeHashtags } from "./utils";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";
import type { CaptionFormValues, CaptionPlatform, CaptionTone, CaptionType, CaptionVariables } from "./types";
import { brandToneToCaptionTone } from "./types";

export function buildDefaultCaptionVariables(
  project: LaunchProject,
  brandProfile: BrandVaultProfile | null
): CaptionVariables {
  return {
    headline: "",
    projectName: project.projectName,
    tagline: brandProfile?.taglineVariants[0] || project.tagline || "",
    audience: project.audience || "",
    launchDate: project.launchDate || "",
    featureOne: "",
    featureTwo: "",
    featureThree: "",
    updateSummary: "",
    version: "",
    cta: brandProfile?.defaultCta || "Visit project",
    link: project.websiteUrl || brandProfile?.socialLinks.website || "",
    customNote: ""
  };
}

export function createDefaultCaptionForm(
  project: LaunchProject,
  brandProfile: BrandVaultProfile | null
): CaptionFormValues {
  const captionType: CaptionType = "Launch Announcement";
  const platform: CaptionPlatform = "Instagram";
  const tone: CaptionTone = brandToneToCaptionTone(brandProfile?.brandTone);
  const template = getTemplateFor(captionType, platform);
  const variables = buildDefaultCaptionVariables(project, brandProfile);
  const hashtags = normalizeHashtags(brandProfile?.defaultHashtags || []);

  return {
    title: `${project.projectName} launch caption`,
    captionType,
    platform,
    tone,
    templateKey: template.templateKey,
    variables,
    hashtags,
    content: ""
  };
}

export function generateCaptionContent(values: CaptionFormValues) {
  const template = getTemplateFor(values.captionType, values.platform, values.templateKey);
  return template.render(values.variables, normalizeHashtags(values.hashtags), values.tone, values.platform).trim();
}
