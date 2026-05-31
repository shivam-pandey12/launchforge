"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive, Wrench } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";
import { ArchiveProjectDialog } from "@/components/projects/archive-project-dialog";
import { ProjectForm } from "@/components/projects/project-form";
import { useProject } from "@/hooks/use-projects";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { archiveProject, updateProject } from "@/lib/projects";
import type { ProjectFormValues } from "@/lib/validation";

export function ProjectSettingsClient({ projectId }: { projectId: string }) {
  const { user } = useAuth();
  const { project, loading, error } = useProject(projectId);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveBusy, setArchiveBusy] = useState(false);
  const [repairBusy, setRepairBusy] = useState(false);
  const [repairMessage, setRepairMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleSave(values: ProjectFormValues) {
    if (!user) return;

    setSaveError(null);
    setSuccess(null);

    try {
      await updateProject(projectId, user.uid, values);
      setSuccess("Project settings saved.");
    } catch (saveErrorValue) {
      setSaveError(mapFirebaseError(saveErrorValue));
    }
  }

  async function handleArchive() {
    if (!project || !user) return;
    setArchiveBusy(true);
    setSaveError(null);

    try {
      await archiveProject(project.id, user.uid);
      router.replace("/dashboard/projects");
    } catch (archiveError) {
      setSaveError(mapFirebaseError(archiveError));
    } finally {
      setArchiveBusy(false);
    }
  }

  async function handleRepairStats() {
    if (!user) return;
    setRepairBusy(true);
    setRepairMessage(null);

    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${projectId}/repair-stats`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`
        }
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        errorMessage?: string;
        data?: {
          checklistItems?: number;
          readinessScore?: number;
          latestAuditId?: string;
        };
      };

      if (!response.ok || data.ok === false) {
        throw new Error(data.errorMessage || "Project repair failed.");
      }

      setRepairMessage(
        `Stats repaired: ${data.data?.checklistItems ?? 0} checklist items, readiness ${data.data?.readinessScore ?? 0}%.`
      );
    } catch (error) {
      setRepairMessage(error instanceof Error ? error.message : "Project repair failed.");
    } finally {
      setRepairBusy(false);
    }
  }

  if (loading) {
    return <LoadingState title="Loading project settings" description="Preparing editable project fields." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Archive}
        title="Project not found"
        description="This project does not exist or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Project settings"
        title={`Edit ${project.projectName}`}
        description="Update the launch basics saved in Firestore. Archiving is soft delete and hides the project from the active list."
      />
      <Card className="p-6 sm:p-8">
        <ProjectForm
          project={project}
          submitLabel="Save changes"
          busyLabel="Saving changes..."
          onSubmit={handleSave}
          error={saveError}
          success={success}
        />
      </Card>
      <Card className="border-[rgba(185,155,85,0.24)] bg-[rgba(255,248,236,0.72)] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.24)] text-[var(--gold-deep)]">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Repair project stats</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Recompute checklist readiness and latest audit summary from the private project subcollections. This is safe to run after interrupted saves or imports.
            </p>
            {repairMessage ? (
              <Alert variant={repairMessage.toLowerCase().includes("failed") || repairMessage.toLowerCase().includes("access") ? "error" : "success"} className="mt-4">
                {repairMessage}
              </Alert>
            ) : null}
          </div>
          <Button type="button" variant="secondary" onClick={handleRepairStats} disabled={repairBusy}>
            <Wrench className="h-4 w-4" aria-hidden="true" />
            {repairBusy ? "Repairing..." : "Repair stats"}
          </Button>
        </div>
      </Card>
      <Card className="border-[rgba(159,63,50,0.25)] bg-[rgba(159,63,50,0.06)] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Archive project</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Hide this project from the active list. Hard delete and archived-project management are reserved for a later phase.
            </p>
          </div>
          <Button type="button" variant="danger" onClick={() => setArchiveOpen(true)}>
            <Archive className="h-4 w-4" aria-hidden="true" />
            Archive project
          </Button>
        </div>
      </Card>
      <ArchiveProjectDialog
        project={project}
        open={archiveOpen}
        busy={archiveBusy}
        onCancel={() => setArchiveOpen(false)}
        onConfirm={handleArchive}
      />
    </div>
  );
}
