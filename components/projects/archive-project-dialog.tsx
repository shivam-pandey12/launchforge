"use client";

import { Archive, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LaunchProject } from "@/types/project";

export function ArchiveProjectDialog({
  project,
  open,
  busy,
  onCancel,
  onConfirm
}: {
  project: LaunchProject | null;
  open: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open || !project) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/45 px-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg rounded-[1.6rem] p-6">
        <div className="flex items-start justify-between gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(199,156,69,0.25)] bg-[rgba(236,215,163,0.35)] text-[var(--gold-deep)]">
            <Archive className="h-5 w-5" aria-hidden="true" />
          </span>
          <button
            type="button"
            className="premium-focus rounded-full p-2 text-[var(--muted)] hover:bg-white/60 hover:text-[var(--foreground)]"
            onClick={onCancel}
            aria-label="Close archive dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <h2 className="mt-5 font-display text-4xl font-semibold text-[var(--foreground)]">
          Archive this project?
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          “{project.projectName}” will disappear from the active projects list. This is a soft archive, not a hard delete.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>
            Keep project
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Archiving..." : "Archive project"}
          </Button>
        </div>
      </div>
    </div>
  );
}
