"use client";

import { useState } from "react";
import { Archive, Copy, Download, Edit3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { LaunchDesign } from "@/lib/launch-studio/types";
import { DesignCanvas } from "./design-canvas";
import { designToFormValues } from "@/lib/launch-studio/firestore";

export function SavedDesignsList({
  designs,
  busy,
  onEdit,
  onDuplicate,
  onArchive,
  onExport
}: {
  designs: LaunchDesign[];
  busy: boolean;
  onEdit: (design: LaunchDesign) => void;
  onDuplicate: (design: LaunchDesign) => void;
  onArchive: (design: LaunchDesign) => void;
  onExport: (design: LaunchDesign) => void;
}) {
  const [filter, setFilter] = useState<"Active" | "Archived">("Active");
  const visibleDesigns = designs.filter((design) =>
    filter === "Archived" ? design.status === "Archived" : design.status !== "Archived"
  );

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Saved designs</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Edit, duplicate, export, or archive project launch graphics.</p>
        </div>
        <div className="flex rounded-full border border-[var(--border)] bg-white/45 p-1">
          {(["Active", "Archived"] as const).map((nextFilter) => (
            <button
              key={nextFilter}
              type="button"
              onClick={() => setFilter(nextFilter)}
              className={`premium-focus rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === nextFilter
                  ? "bg-[var(--gold-soft)] text-[#11100d]"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {nextFilter}
            </button>
          ))}
        </div>
      </div>

      {visibleDesigns.length === 0 ? (
        <div className="mt-6 rounded-[1.2rem] border border-dashed border-[rgba(42,33,22,0.18)] bg-white/35 p-8 text-center">
          <p className="font-semibold text-[var(--foreground)]">
            {filter === "Archived" ? "No archived designs yet." : "No saved designs yet."}
          </p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {filter === "Archived"
              ? "Archived designs will appear here."
              : "Compose a canvas and save it to keep it with this project."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {visibleDesigns.map((design) => (
            <div key={design.id} className="rounded-[1.25rem] border border-[var(--border)] bg-white/45 p-4">
              <DesignCanvas values={designToFormValues(design)} mini className="mx-auto max-w-xs rounded-[1.1rem]" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="soft">{design.designType}</Badge>
                <Badge variant="outline">{design.format}</Badge>
                <Badge variant={design.status === "Archived" ? "outline" : "gold"}>{design.status}</Badge>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-[var(--foreground)]">{design.title}</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {design.exportedCount} exports · Updated {formatFirestoreDate(design.updatedAt, "recently")}
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button type="button" variant="secondary" onClick={() => onEdit(design)} disabled={busy}>
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  Open/Edit
                </Button>
                <Button type="button" variant="secondary" onClick={() => onExport(design)} disabled={busy || design.status === "Archived"}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export PNG
                </Button>
                <Button type="button" variant="secondary" onClick={() => onDuplicate(design)} disabled={busy}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Duplicate
                </Button>
                <Button type="button" variant="ghost" onClick={() => onArchive(design)} disabled={busy || design.status === "Archived"}>
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  Archive
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
