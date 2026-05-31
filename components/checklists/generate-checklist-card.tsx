import { Radar } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { LaunchProject } from "@/types/project";

export function GenerateChecklistCard({
  project,
  generating,
  onGenerate
}: {
  project: LaunchProject;
  generating: boolean;
  onGenerate: () => void;
}) {
  return (
    <Card className="p-8 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)]">
        <Radar className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-6 font-display text-4xl font-semibold text-[var(--foreground)]">
        Generate Launch Radar
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
        Build a structured launch checklist for {project.projectName} based on its project type: {project.projectType}.
        This is manual launch preparation, not automated website scanning.
      </p>
      <div className="mx-auto mt-6 max-w-2xl">
        <Alert variant="info">
          LaunchForge will save checklist items to this project and update readiness stats as you complete them.
        </Alert>
      </div>
      <Button
        type="button"
        variant="dark"
        size="lg"
        className="mt-7"
        onClick={onGenerate}
        disabled={generating}
      >
        {generating ? "Generating..." : "Generate checklist"}
      </Button>
    </Card>
  );
}
