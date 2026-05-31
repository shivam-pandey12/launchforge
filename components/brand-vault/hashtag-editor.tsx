"use client";

import { Hash, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function HashtagEditor({
  hashtags,
  onChange
}: {
  hashtags: string[];
  onChange: (hashtags: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function addHashtag() {
    const next = draft.replace(/^#+/, "").trim();
    if (!next || hashtags.length >= 20) return;

    const exists = hashtags.some((tag) => tag.toLowerCase() === next.toLowerCase());
    if (!exists) {
      onChange([...hashtags, next]);
    }
    setDraft("");
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <Label htmlFor="brand-hashtag">Default hashtags</Label>
          <Input
            id="brand-hashtag"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addHashtag();
              }
            }}
            placeholder="launchday"
          />
        </div>
        <Button type="button" onClick={addHashtag} disabled={hashtags.length >= 20}>
          Add hashtag
        </Button>
      </div>
      {hashtags.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/38 p-4 text-sm text-[var(--muted)]">
          No hashtags yet. Add up to 20 reusable tags for Caption Studio and launch assets.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/62 px-3 py-2 text-sm font-semibold text-[var(--foreground)]">
              <Hash className="h-3.5 w-3.5 text-[var(--gold-deep)]" aria-hidden="true" />
              {tag}
              <button
                type="button"
                className="premium-focus rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
                onClick={() => onChange(hashtags.filter((item) => item !== tag))}
                aria-label={`Remove ${tag}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
