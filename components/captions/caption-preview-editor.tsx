"use client";

import { Clipboard, RotateCcw, Save, Wand2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { platformLimits } from "@/lib/captions/platforms";
import type { CaptionFormValues } from "@/lib/captions/types";

export function CaptionPreviewEditor({
  values,
  onContentChange,
  onGenerate,
  onReset,
  onCopy,
  onSave,
  saving,
  copying,
  generateDisabled = false,
  saveDisabled = false,
  disabledReason
}: {
  values: CaptionFormValues;
  onContentChange: (content: string) => void;
  onGenerate: () => void;
  onReset: () => void;
  onCopy: () => void;
  onSave: () => void;
  saving: boolean;
  copying: boolean;
  generateDisabled?: boolean;
  saveDisabled?: boolean;
  disabledReason?: string;
}) {
  const maxLength = platformLimits[values.platform];
  const tooLong = values.content.length > maxLength;

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Label htmlFor="caption-content">Editable generated caption</Label>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {values.content.length}/{maxLength} characters for {values.platform}
          </p>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Template setup fields live-refresh this preview. Direct edits here are your final manual copy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={onGenerate} disabled={generateDisabled}>
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Regenerate
          </Button>
          <Button type="button" variant="ghost" onClick={onReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset edits
          </Button>
        </div>
      </div>
      {tooLong ? (
        <Alert variant="warning">
          This caption is longer than the recommended {maxLength} characters for {values.platform}. You can still save it.
        </Alert>
      ) : null}
      {disabledReason ? <Alert variant="warning">{disabledReason}</Alert> : null}
      <Textarea
        id="caption-content"
        value={values.content}
        onChange={(event) => onContentChange(event.target.value)}
        className="min-h-[24rem] text-base leading-7"
        placeholder="Generate a caption to start editing."
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCopy} disabled={!values.content.trim() || copying}>
          <Clipboard className="h-4 w-4" aria-hidden="true" />
          {copying ? "Copying..." : "Copy caption"}
        </Button>
        <Button type="button" onClick={onSave} disabled={!values.content.trim() || saving || saveDisabled}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : values.captionId ? "Save update" : "Save caption"}
        </Button>
      </div>
      <p className="rounded-2xl border border-[var(--border)] bg-white/42 p-3 text-xs leading-5 text-[var(--muted)]">
        Save puts this caption in the Saved captions list below. From there you can edit it again, copy it with a count update, duplicate it, archive it, or send it into Launch Studio and Dispatch.
      </p>
    </div>
  );
}
