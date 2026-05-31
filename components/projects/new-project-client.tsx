"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";
import { ProjectForm } from "@/components/projects/project-form";
import { useUserProjects } from "@/hooks/use-projects";
import { canUseFeature, getUpgradeMessage } from "@/lib/billing/plans";
import { incrementUsage } from "@/lib/billing/usage";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { createProject } from "@/lib/projects";
import type { ProjectFormValues } from "@/lib/validation";

export function NewProjectClient() {
  const { user, profile } = useAuth();
  const { projects } = useUserProjects();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: ProjectFormValues) {
    if (!user) {
      setError("Please login before creating a project.");
      return;
    }

    setError(null);

    try {
      const billableProjects = projects.filter((project) => !project.demoProject).length;
      if (!canUseFeature({ featureKey: "create_project", used: billableProjects, profile })) {
        setError(getUpgradeMessage("create_project"));
        return;
      }

      const projectId = await createProject(user.uid, values, profile?.activeWorkspaceId || profile?.defaultWorkspaceId || "");
      await incrementUsage(user.uid, "projectsCreated").catch(() => undefined);
      router.push(`/dashboard/projects/${projectId}/overview`);
    } catch (submitError) {
      setError(mapFirebaseError(submitError));
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Project setup"
        title="Create a launch project"
        description="This form now creates a real Firestore project under your authenticated account."
      />
      {error === getUpgradeMessage("create_project") ? <UpgradePrompt message={error} /> : null}
      <Card className="p-6 sm:p-8">
        <ProjectForm
          submitLabel="Create project"
          busyLabel="Creating project..."
          onSubmit={handleSubmit}
          error={error === getUpgradeMessage("create_project") ? null : error}
        />
      </Card>
    </div>
  );
}
