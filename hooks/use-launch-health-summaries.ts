"use client";

import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { generateLaunchHealthReport, launchHealthRiskRank } from "@/lib/launch-health/generate-report";
import type { LaunchHealthLevel, LaunchHealthReport } from "@/lib/launch-health/types";
import type { LaunchProject } from "@/types/project";

export type LaunchHealthReportsByProject = Record<string, LaunchHealthReport>;

export function useLaunchHealthSummaries(projects: LaunchProject[]) {
  const { profiles: brandProfiles, loading: brandLoading, error: brandError } = useBrandVaultProfiles(projects);
  const { summaries: captionSummaries, loading: captionLoading, error: captionError } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries, loading: designLoading, error: designError } = useLaunchDesignSummaries(projects);
  const { summaries: dispatchSummaries, loading: dispatchLoading, error: dispatchError } = useDispatchSummaries(projects);

  const reports = Object.fromEntries(
    projects.map((project) => {
      const designSummary = designSummaries[project.id];
      const dispatchSummary = dispatchSummaries[project.id];
      return [
        project.id,
        generateLaunchHealthReport({
          project,
          brandScore: brandProfiles[project.id]?.completionScore || 0,
          savedCaptionCount: captionSummaries[project.id]?.savedCount || 0,
          savedDesignCount: designSummary?.savedCount || 0,
          exportedDesignCount: designSummary?.exportedCount || 0,
          dispatchSettingsSaved: Boolean(dispatchSummary?.settings),
          dispatchPublic: Boolean(dispatchSummary?.settings?.isPublic),
          publishedDispatchCount: dispatchSummary?.publishedCount || 0
        })
      ];
    })
  ) as LaunchHealthReportsByProject;

  const values = Object.values(reports);
  const averageScore =
    values.length > 0
      ? Math.round(values.reduce((total, report) => total + report.score, 0) / values.length)
      : 0;
  const launchReadyCount = values.filter(
    (report) => report.level === "Launch Ready" || report.level === "Launch System Strong"
  ).length;
  const highestRiskReport = [...values].sort((a, b) => {
    if (launchHealthRiskRank[a.risk] !== launchHealthRiskRank[b.risk]) {
      return launchHealthRiskRank[a.risk] - launchHealthRiskRank[b.risk];
    }
    return a.score - b.score;
  })[0] || null;
  const levelCounts = values.reduce(
    (counts, report) => ({
      ...counts,
      [report.level]: (counts[report.level] || 0) + 1
    }),
    {} as Record<LaunchHealthLevel, number>
  );

  return {
    reports,
    averageScore,
    launchReadyCount,
    highestRiskReport,
    levelCounts,
    loading: brandLoading || captionLoading || designLoading || dispatchLoading,
    error: brandError || captionError || designError || dispatchError
  };
}
