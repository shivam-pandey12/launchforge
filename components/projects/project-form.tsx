"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { activeProjectStatuses, projectStatuses, projectTypes } from "@/lib/constants";
import { projectSchema, type ProjectFormValues } from "@/lib/validation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { LaunchProject } from "@/types/project";

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs font-medium text-[var(--danger)]">{message}</p> : null;
}

function projectToValues(project?: LaunchProject | null): ProjectFormValues {
  return {
    projectName: project?.projectName || "",
    projectType: project?.projectType || "SaaS",
    tagline: project?.tagline || "",
    websiteUrl: project?.websiteUrl || "",
    launchDate: project?.launchDate || "",
    audience: project?.audience || "",
    status: project?.status && project.status !== "Archived" ? project.status : "Idea",
    description: project?.description || ""
  };
}

export function ProjectForm({
  project,
  submitLabel,
  busyLabel,
  onSubmit,
  error,
  success,
  includeArchivedStatus = false
}: {
  project?: LaunchProject | null;
  submitLabel: string;
  busyLabel: string;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  error?: string | null;
  success?: string | null;
  includeArchivedStatus?: boolean;
}) {
  const statusOptions = includeArchivedStatus ? projectStatuses : activeProjectStatuses;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: projectToValues(project)
  });

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
      {success ? <Alert variant="success">{success}</Alert> : null}
      {error ? <Alert variant="error">{error}</Alert> : null}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="project-name">Project name</Label>
          <Input id="project-name" placeholder="Example SaaS Launch" {...register("projectName")} />
          <FieldError message={errors.projectName?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="project-type">Project type</Label>
          <Select id="project-type" {...register("projectType")}>
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
          <FieldError message={errors.projectType?.message} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="tagline">Tagline</Label>
        <Input id="tagline" placeholder="A calmer way to launch your product" {...register("tagline")} />
        <FieldError message={errors.tagline?.message} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="website">Website URL</Label>
          <Input id="website" type="url" placeholder="https://example.com" {...register("websiteUrl")} />
          <FieldError message={errors.websiteUrl?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="launch-date">Launch date</Label>
          <Input id="launch-date" type="date" {...register("launchDate")} />
          <FieldError message={errors.launchDate?.message} />
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="audience">Audience</Label>
          <Input id="audience" placeholder="Indie builders and creators" {...register("audience")} />
          <FieldError message={errors.audience?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="status">Status</Label>
          <Select id="status" {...register("status")}>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <FieldError message={errors.status?.message} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Describe what is launching and what the audience should understand first."
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>
      <div className="flex flex-col gap-3 rounded-[1.2rem] border border-[rgba(199,156,69,0.24)] bg-[rgba(236,215,163,0.22)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-[var(--muted)]">
          Project data is saved to Firestore under your authenticated account.
        </p>
        <Button type="submit" variant="dark" size="lg" disabled={isSubmitting}>
          {isSubmitting ? busyLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
