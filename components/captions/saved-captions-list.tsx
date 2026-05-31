"use client";

import Link from "next/link";
import { Archive, Clipboard, Copy, Edit3 } from "lucide-react";
import { useState } from "react";
import { CaptionPlatformBadge, CaptionStatusBadge, CaptionToneBadge } from "@/components/captions/caption-platform-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { Caption } from "@/lib/captions/types";

type SavedFilter = "Active" | "Archived";

export function SavedCaptionsList({
  captions,
  busy,
  onEdit,
  onCopy,
  onDuplicate,
  onArchive,
  projectId
}: {
  captions: Caption[];
  busy: boolean;
  onEdit: (caption: Caption) => void;
  onCopy: (caption: Caption) => void;
  onDuplicate: (caption: Caption) => void;
  onArchive: (caption: Caption) => void;
  projectId?: string;
}) {
  const [filter, setFilter] = useState<SavedFilter>("Active");
  const visibleCaptions = captions.filter((caption) =>
    filter === "Archived" ? caption.status === "Archived" : caption.status !== "Archived"
  );

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Saved captions</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Manage saved template captions for this project.
          </p>
        </div>
        <div className="flex rounded-full border border-[var(--border)] bg-white/45 p-1">
          {(["Active", "Archived"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`premium-focus rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === item
                  ? "bg-[var(--gold-soft)] text-[var(--midnight)]"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {visibleCaptions.length === 0 ? (
        <Alert variant="info" className="mt-5">
          {filter === "Archived"
            ? "No archived captions yet."
            : "No saved captions yet. Generate and save your first template caption."}
        </Alert>
      ) : (
        <div className="mt-5 grid gap-4">
          {visibleCaptions.map((caption) => (
            <div key={caption.id} className="rounded-[1.25rem] border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2">
                    <CaptionStatusBadge status={caption.status} />
                    <CaptionPlatformBadge platform={caption.platform} />
                    <CaptionToneBadge tone={caption.tone} />
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-[var(--foreground)]">
                    {caption.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-[var(--muted)]">
                    {caption.content}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[var(--muted)]">
                    Updated {formatFirestoreDate(caption.updatedAt, "recently")} · Copied {caption.copiedCount} times
                  </p>
                </div>
                <div className="grid gap-2 lg:w-72">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(caption)} disabled={busy}>
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => onCopy(caption)} disabled={busy}>
                      <Clipboard className="h-4 w-4" aria-hidden="true" />
                      Copy
                    </Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => onDuplicate(caption)} disabled={busy}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Duplicate
                    </Button>
                    {caption.status !== "Archived" ? (
                      <Button type="button" variant="secondary" size="sm" onClick={() => onArchive(caption)} disabled={busy}>
                        <Archive className="h-4 w-4" aria-hidden="true" />
                        Archive
                      </Button>
                    ) : null}
                  </div>
                  {projectId && caption.status !== "Archived" ? (
                    <div className="grid gap-2 rounded-2xl border border-[var(--border)] bg-white/45 p-2 sm:grid-cols-2">
                      <Link
                        href={`/dashboard/projects/${projectId}/launch-studio?captionId=${caption.id}`}
                        className="premium-focus inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full border border-transparent bg-[var(--gold-soft)] px-3 text-xs font-semibold text-[#11100d] transition hover:bg-[#e8cd86]"
                      >
                        Launch Studio
                      </Link>
                      <Link
                        href={`/dashboard/projects/${projectId}/dispatch?captionId=${caption.id}`}
                        className="premium-focus inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full border border-[var(--border)] bg-white/75 px-3 text-xs font-semibold text-[var(--foreground)] transition hover:bg-white"
                      >
                        Dispatch
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
