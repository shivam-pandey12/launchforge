"use client";

import { useBrandVault } from "@/hooks/use-brand-vault";
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProjectDispatch } from "@/hooks/use-project-dispatch";
import { useProjectLaunchDesigns } from "@/hooks/use-launch-designs";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { generateLaunchHealthReport } from "@/lib/launch-health/generate-report";
import type { LaunchProject } from "@/types/project";

export function useLaunchHealth(project: LaunchProject | null) {
  const { profile: brandProfile, loading: brandLoading, error: brandError } = useBrandVault(project);
  const { captions, loading: captionsLoading, error: captionsError } = useProjectCaptions(project);
  const { designs, loading: designsLoading, error: designsError } = useProjectLaunchDesigns(project);
  const {
    posts,
    publishedPosts,
    loading: dispatchLoading,
    error: dispatchError
  } = useProjectDispatch(project);
  const { settings, loading: settingsLoading, error: settingsError } = usePublicSettings(project);

  const activeCaptions = captions.filter((caption) => caption.status !== "Archived");
  const activeDesigns = designs.filter((design) => design.status !== "Archived");
  const exportedDesignCount = designs.reduce((total, design) => total + design.exportedCount, 0);
  const report = project
    ? generateLaunchHealthReport({
        project,
        brandScore: brandProfile?.completionScore || 0,
        savedCaptionCount: activeCaptions.length,
        savedDesignCount: activeDesigns.length,
        exportedDesignCount,
        dispatchSettingsSaved: Boolean(settings),
        dispatchPublic: Boolean(settings?.isPublic),
        publishedDispatchCount: publishedPosts.length
      })
    : null;

  return {
    report,
    brandProfile,
    captions,
    designs,
    dispatchPosts: posts,
    publicSettings: settings,
    loading: brandLoading || captionsLoading || designsLoading || dispatchLoading || settingsLoading,
    error: brandError || captionsError || designsError || dispatchError || settingsError
  };
}
