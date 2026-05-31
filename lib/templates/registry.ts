import { captionTemplates } from "@/lib/captions/templates";
import { dispatchStylePresets } from "@/lib/dispatch/styles";
import { dispatchUpdateTypes } from "@/lib/dispatch/types";
import { launchTemplates } from "@/lib/launch-studio/templates";
import type { TemplateMetadata, TemplateModule } from "./types";

const staticVersion = "2026-05-phase-13";
const allProjectTypes = ["All"];

function premium(planRequired: TemplateMetadata["planRequired"]) {
  return planRequired !== "free";
}

const captionRegistry: TemplateMetadata[] = captionTemplates.map((template) => ({
  templateKey: template.templateKey,
  title: template.title,
  description: template.description,
  category: template.category || "Caption",
  module: "captions",
  supportedProjectTypes: allProjectTypes,
  supportedPlatforms: [template.platform],
  tone: template.tone || template.captionType,
  planRequired: template.planRequired || "free",
  tags: template.tags || [template.captionType, template.platform],
  isPremium: premium(template.planRequired || "free"),
  isNew: template.isNew,
  isFeatured: template.isFeatured,
  previewText: template.description,
  previewData: {
    captionType: template.captionType,
    platform: template.platform,
    recommendedLength: template.maxRecommendedLength
  },
  staticVersion
}));

const launchStudioRegistry: TemplateMetadata[] = launchTemplates.map((template) => ({
  templateKey: template.templateKey,
  title: template.title,
  description: template.description,
  category: template.category,
  module: "launch-studio",
  supportedProjectTypes: allProjectTypes,
  supportedFormats: template.supportedFormats,
  tone: template.recommendedTone,
  visualStyle: template.visualStyle,
  planRequired: template.planRequired,
  tags: [...template.previewTags, template.pack || "Core"],
  isPremium: premium(template.planRequired),
  isNew: template.isNew,
  isFeatured: template.isFeatured,
  previewText: template.defaultContent.badgeText || template.description,
  previewData: {
    designType: template.designType,
    pack: template.pack || "Core"
  },
  staticVersion
}));

const dispatchPageRegistry: TemplateMetadata[] = dispatchStylePresets.map((style) => ({
  templateKey: style.styleKey,
  title: style.title,
  description: style.description,
  category: style.category,
  module: "dispatch-page",
  supportedProjectTypes: allProjectTypes,
  visualStyle: style.visualStyle,
  planRequired: style.planRequired,
  tags: style.tags,
  isPremium: premium(style.planRequired),
  isNew: style.isNew,
  isFeatured: style.isFeatured,
  previewText: style.description,
  previewData: {
    previewTone: style.previewTone
  },
  staticVersion
}));

const dispatchPostRegistry: TemplateMetadata[] = dispatchUpdateTypes.map((type, index) => ({
  templateKey: `dispatch-post-${type.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  title: `${type} Dispatch Post`,
  description: `Structured Dispatch post framing for ${type.toLowerCase()} updates.`,
  category: "Dispatch Post",
  module: "dispatch-post",
  supportedProjectTypes: allProjectTypes,
  planRequired: index < 4 ? "free" : index < 8 ? "pro" : "studio",
  tags: ["dispatch", "post", type.toLowerCase()],
  isPremium: index >= 4,
  isNew: type === "Pricing Update" || type === "Announcement",
  previewText: "Title, summary, body, tags, and public timeline copy.",
  previewData: {
    updateType: type
  },
  staticVersion
}));

export const templateRegistry: TemplateMetadata[] = [
  ...captionRegistry,
  ...launchStudioRegistry,
  ...dispatchPageRegistry,
  ...dispatchPostRegistry
];

export function getTemplateMetadata(templateKey: string, module?: TemplateModule) {
  return (
    templateRegistry.find((template) => template.templateKey === templateKey && (!module || template.module === module)) ||
    null
  );
}

export function getTemplatesByModule(module: TemplateModule) {
  return templateRegistry.filter((template) => template.module === module);
}

export function legacyTemplateMetadata(templateKey: string, module: TemplateModule = "captions"): TemplateMetadata {
  return {
    templateKey,
    title: "Legacy template",
    description: "A saved template key from an earlier LaunchForge phase. It remains readable and editable.",
    category: "Legacy",
    module,
    supportedProjectTypes: allProjectTypes,
    planRequired: "free",
    tags: ["legacy"],
    isPremium: false,
    staticVersion
  };
}
