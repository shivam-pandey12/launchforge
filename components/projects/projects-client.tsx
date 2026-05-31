"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { useAuth } from "@/components/providers/auth-provider";
import { ArchiveProjectDialog } from "@/components/projects/archive-project-dialog";
import { ProjectList } from "@/components/projects/project-list";
import { useAuditSummaries } from "@/hooks/use-audit-summaries";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useLaunchHealthSummaries } from "@/hooks/use-launch-health-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { routes } from "@/lib/constants";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { archiveProject } from "@/lib/projects";
import type { LaunchProject } from "@/types/project";

export function ProjectsClient() {
  const { user } = useAuth();
  const { projects, loading, error } = useUserProjects();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries: captionSummaries } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries } = useLaunchDesignSummaries(projects);
  const { summaries: dispatchSummaries } = useDispatchSummaries(projects);
  const { summaries: auditSummaries } = useAuditSummaries(projects);
  const { reports: healthReports } = useLaunchHealthSummaries(projects);
  const [archiveTarget, setArchiveTarget] = useState<LaunchProject | null>(null);
  const [archiveBusy, setArchiveBusy] = useState(false);
  const [archiveError, setArchiveError] = useState<string | null>(null);

  async function handleArchive() {
    if (!archiveTarget || !user) return;

    setArchiveBusy(true);
    setArchiveError(null);

    try {
      await archiveProject(archiveTarget.id, user.uid);
      setArchiveTarget(null);
    } catch (nextError) {
      setArchiveError(mapFirebaseError(nextError));
    } finally {
      setArchiveBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Launch projects"
        title="Projects"
        description="Your real Firestore-backed launch projects are listed here. Archive hides a project from this active workspace."
        ctaLabel="Create project"
        ctaHref={routes.newProject}
      />
      {archiveError ? <Alert variant="error">{archiveError}</Alert> : null}
      <ProjectList
        projects={projects}
        loading={loading}
        error={error}
        brandProfiles={brandProfiles}
        captionSummaries={captionSummaries}
        designSummaries={designSummaries}
        dispatchSummaries={dispatchSummaries}
        auditSummaries={auditSummaries}
        healthReports={healthReports}
        onArchive={setArchiveTarget}
      />
      <ArchiveProjectDialog
        project={archiveTarget}
        open={Boolean(archiveTarget)}
        busy={archiveBusy}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
      />
    </div>
  );
}
