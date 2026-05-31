"use client";

import { useMemo } from "react";
import { useProjectChecklist } from "@/hooks/use-project-checklist";
import { useProject } from "@/hooks/use-projects";
import { generateLaunchReadinessReport } from "@/lib/reports/generate-report";

export function useLaunchReport(projectId: string) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const checklist = useProjectChecklist(project);

  const report = useMemo(() => {
    if (!project || checklist.items.length === 0) {
      return null;
    }

    return generateLaunchReadinessReport(project, checklist.items);
  }, [checklist.items, project]);

  return {
    project,
    report,
    items: checklist.items,
    loading: projectLoading || (Boolean(project) && checklist.loading),
    error: projectError || checklist.error,
    checklistGenerated: checklist.items.length > 0
  };
}
