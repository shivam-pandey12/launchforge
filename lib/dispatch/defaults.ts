import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";
import { generateDispatchSlug } from "./slugs";
import { defaultDispatchStyleKey } from "./styles";
import type { DispatchPostFormValues, PublicSettingsFormValues } from "./types";

export function createDefaultPublicSettings(
  project: LaunchProject,
  brandProfile: BrandVaultProfile | null
): PublicSettingsFormValues {
  const publicSlug = project.publicSlug || generateDispatchSlug(project.projectName, "launch");
  const description =
    brandProfile?.longDescription ||
    project.description ||
    project.tagline ||
    "Follow launch notes, updates, and milestones for this project.";
  const publicUrl = project.websiteUrl || brandProfile?.socialLinks.website || "";

  return {
    projectId: project.id,
    ownerId: project.ownerId,
    publicSlug,
    isPublic: false,
    publicTitle: project.projectName,
    publicTagline: brandProfile?.taglineVariants[0] || project.tagline || "Launch updates from the builder desk.",
    publicDescription: description,
    publicCta: brandProfile?.defaultCta || "Visit project",
    publicUrl,
    dispatchStyleKey: defaultDispatchStyleKey,
    showBranding: true,
    showTimeline: true,
    showSocialLinks: true,
    showLaunchScore: true,
    showReportsBadge: true,
    seoTitle: `${project.projectName} launch updates`,
    seoDescription: description.slice(0, 160),
    ogImageUrl: brandProfile?.logoUrl || brandProfile?.screenshots[0]?.url || ""
  };
}

export function createDefaultDispatchPost(project: LaunchProject): DispatchPostFormValues {
  const title = `${project.projectName} launch update`;
  return {
    projectId: project.id,
    ownerId: project.ownerId,
    title,
    slug: generateDispatchSlug(title),
    summary: project.tagline || "A short update from the launch desk.",
    content: project.description || "Share what changed, why it matters, and what users should do next.",
    updateType: "Announcement",
    status: "Draft",
    version: "",
    tags: [],
    coverImageUrl: "",
    linkedCaptionId: "",
    linkedDesignId: "",
    featured: false,
    pinned: false
  };
}
