import type { TemplateFilters, TemplateMetadata } from "./types";

function hasText(template: TemplateMetadata, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    template.title,
    template.description,
    template.category,
    template.module,
    template.tone || "",
    template.visualStyle || "",
    template.tags.join(" "),
    template.supportedPlatforms?.join(" ") || "",
    template.supportedFormats?.join(" ") || ""
  ].join(" ").toLowerCase().includes(q);
}

export function filterTemplates(templates: TemplateMetadata[], filters: TemplateFilters) {
  return templates.filter((template) => {
    if (filters.module && filters.module !== "all" && template.module !== filters.module) return false;
    if (filters.category && filters.category !== "all" && template.category !== filters.category) return false;
    if (filters.planRequired && filters.planRequired !== "all" && template.planRequired !== filters.planRequired) return false;
    if (filters.projectType && filters.projectType !== "all" && !template.supportedProjectTypes.includes(filters.projectType) && !template.supportedProjectTypes.includes("All")) return false;
    if (filters.tone && filters.tone !== "all" && template.tone !== filters.tone) return false;
    if (filters.platform && filters.platform !== "all" && !(template.supportedPlatforms || []).includes(filters.platform)) return false;
    if (filters.format && filters.format !== "all" && !(template.supportedFormats || []).includes(filters.format)) return false;
    if (filters.visualStyle && filters.visualStyle !== "all" && template.visualStyle !== filters.visualStyle) return false;
    if (filters.tag && filters.tag !== "all" && !template.tags.includes(filters.tag)) return false;
    if (filters.freeOnly && template.planRequired !== "free") return false;
    if (filters.premiumOnly && template.planRequired === "free") return false;
    if (filters.featuredOnly && !template.isFeatured) return false;
    if (filters.newOnly && !template.isNew) return false;
    return hasText(template, filters.query || "");
  });
}

export function uniqueTemplateValues(templates: TemplateMetadata[], pick: (template: TemplateMetadata) => string | undefined) {
  return Array.from(new Set(templates.map(pick).filter(Boolean) as string[])).sort();
}

export function uniqueTemplateListValues(templates: TemplateMetadata[], pick: (template: TemplateMetadata) => string[] | undefined) {
  return Array.from(new Set(templates.flatMap((template) => pick(template) || []))).sort();
}
