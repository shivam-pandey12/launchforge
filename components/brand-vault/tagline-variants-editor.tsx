"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TaglineVariantsEditor({
  taglines,
  onChange
}: {
  taglines: string[];
  onChange: (taglines: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function addTagline() {
    const next = draft.trim();
    if (!next || taglines.length >= 8) return;

    onChange([...taglines, next]);
    setDraft("");
  }

  function updateTagline(index: number, value: string) {
    onChange(taglines.map((tagline, nextIndex) => (nextIndex === index ? value : tagline)));
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <Label htmlFor="brand-tagline">Tagline variants</Label>
          <Input
            id="brand-tagline"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTagline();
              }
            }}
            placeholder="Prepare your launch before the world sees it."
          />
        </div>
        <Button type="button" onClick={addTagline} disabled={taglines.length >= 8}>
          Add tagline
        </Button>
      </div>
      {taglines.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/38 p-4 text-sm text-[var(--muted)]">
          No tagline variants yet. Add up to 8 reusable lines for Caption Studio, posters, and update pages.
        </p>
      ) : (
        <div className="grid gap-3">
          {taglines.map((tagline, index) => (
            <div key={`${tagline}-${index}`} className="grid gap-2 rounded-2xl border border-[var(--border)] bg-white/45 p-3 sm:grid-cols-[1fr_auto]">
              <Input
                value={tagline}
                onChange={(event) => updateTagline(index, event.target.value)}
                aria-label={`Tagline variant ${index + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                onClick={() => onChange(taglines.filter((_, nextIndex) => nextIndex !== index))}
                aria-label={`Remove tagline variant ${index + 1}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
