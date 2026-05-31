import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { Caption } from "@/lib/captions/types";
import type { LaunchProject } from "@/types/project";
import { getLaunchTemplate } from "./templates";
import type { LaunchDesignFormValues } from "./types";
import { firstUsefulText } from "./utils";

function captionExcerpt(caption: Caption | null) {
  if (!caption) return "";
  return caption.content.replace(/\s+/g, " ").slice(0, 180).trim();
}

export function createDefaultDesign(
  project: LaunchProject,
  brandProfile: BrandVaultProfile | null,
  caption: Caption | null = null
): LaunchDesignFormValues {
  const template = getLaunchTemplate("ivory-launch");
  const tagline = firstUsefulText(brandProfile?.taglineVariants[0] || "", project.tagline);
  const link = firstUsefulText(project.websiteUrl || "", brandProfile?.socialLinks.website || "");
  const screenshot = brandProfile?.screenshots[0]?.url || "";

  return {
    projectId: project.id,
    ownerId: project.ownerId,
    title: `${project.projectName} launch design`,
    designType: "Launch Announcement",
    format: "Instagram Square",
    customWidth: 1200,
    customHeight: 1200,
    templateKey: template.templateKey,
    linkedCaptionId: caption?.id || "",
    content: {
      headline: project.projectName,
      subheading: tagline || "Prepare your launch before the world sees it.",
      body: firstUsefulText(captionExcerpt(caption), brandProfile?.longDescription || "", project.description),
      featureOne: "Launch-ready checklist",
      featureTwo: "Reusable launch copy",
      featureThree: "Clean readiness report",
      cta: brandProfile?.defaultCta || "Visit project",
      url: link,
      badgeText: template.defaultContent.badgeText || "Now live",
      footerText: template.defaultContent.footerText || "Prepared with LaunchForge",
      captionExcerpt: captionExcerpt(caption)
    },
    style: {
      primaryColor: brandProfile?.primaryColor || "#11100D",
      secondaryColor: brandProfile?.secondaryColor || "#F7F1E6",
      accentColor: brandProfile?.accentColor || "#D6B76A",
      backgroundColor: brandProfile?.backgroundColor || "#FFF8EC",
      textColor: brandProfile?.textColor || "#111111",
      layoutStyle: template.layoutConfig.layoutStyle,
      visualStyle: brandProfile?.visualStyle || template.visualStyle,
      typographyStyle: brandProfile?.typographyStyle || "Premium Mixed",
      brandTone: brandProfile?.brandTone || template.recommendedTone,
      backgroundPattern: template.layoutConfig.backgroundPattern,
      borderStyle: template.layoutConfig.borderStyle
    },
    assets: {
      logoUrl: brandProfile?.logoUrl || "",
      screenshotUrl: screenshot,
      backgroundImageUrl: "",
      iconUrl: ""
    },
    status: "Saved",
    exportedCount: 0
  };
}

export function applyCaptionToDesign(values: LaunchDesignFormValues, caption: Caption | null) {
  if (!caption) {
    return {
      ...values,
      linkedCaptionId: "",
      content: { ...values.content, captionExcerpt: "" }
    };
  }

  return {
    ...values,
    linkedCaptionId: caption.id,
    content: {
      ...values.content,
      body: values.content.body || captionExcerpt(caption),
      captionExcerpt: captionExcerpt(caption)
    }
  };
}
