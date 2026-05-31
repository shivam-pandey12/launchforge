import type { ChecklistItem } from "@/lib/checklists/types";
import { checklistTemplates } from "@/lib/checklists/templates";
import type { LaunchProject, ProjectType } from "@/types/project";

export function getChecklistTemplateForProjectType(projectType: ProjectType) {
  return checklistTemplates
    .filter(
      (item) =>
        !item.applicableProjectTypes ||
        item.applicableProjectTypes.includes(projectType)
    )
    .sort((a, b) => a.order - b.order);
}

export function generateChecklistItemsForProject(project: LaunchProject): ChecklistItem[] {
  return getChecklistTemplateForProjectType(project.projectType).map((item) => ({
    ...item,
    id: "",
    projectId: project.id,
    ownerId: project.ownerId,
    completed: false,
    completedAt: null,
    createdAt: null,
    updatedAt: null,
    source: "template"
  }));
}
