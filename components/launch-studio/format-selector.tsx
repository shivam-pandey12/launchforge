"use client";

import { Check } from "lucide-react";
import { customCanvasLargeWarning, customCanvasMax, customCanvasMin, formatPresets } from "@/lib/launch-studio/formats";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LaunchDesignFormat } from "@/lib/launch-studio/types";
import { cn } from "@/lib/utils";

export function FormatSelector({
  value,
  customWidth,
  customHeight,
  onChange,
  onCustomDimensionsChange
}: {
  value: LaunchDesignFormat;
  customWidth: number;
  customHeight: number;
  onChange: (format: LaunchDesignFormat) => void;
  onCustomDimensionsChange: (width: number, height: number) => void;
}) {
  function updateDimension(type: "width" | "height", nextValue: string) {
    const parsed = Number(nextValue);
    if (!Number.isFinite(parsed)) return;
    const safeValue = Math.round(parsed);
    onCustomDimensionsChange(type === "width" ? safeValue : customWidth, type === "height" ? safeValue : customHeight);
  }

  const customOutOfRange =
    customWidth < customCanvasMin ||
    customWidth > customCanvasMax ||
    customHeight < customCanvasMin ||
    customHeight > customCanvasMax;
  const customIsLarge = customWidth > customCanvasLargeWarning || customHeight > customCanvasLargeWarning;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {Object.values(formatPresets).map((preset) => {
        const active = value === preset.format;
        const width = preset.format === "Custom" ? customWidth : preset.width;
        const height = preset.format === "Custom" ? customHeight : preset.height;
        return (
          <button
            key={preset.format}
            type="button"
            onClick={() => onChange(preset.format)}
            className={cn(
              "premium-focus rounded-[1.1rem] border p-4 text-left transition",
              active
                ? "border-[rgba(185,155,85,0.42)] bg-[rgba(236,215,163,0.26)] shadow-[0_14px_38px_rgba(155,113,48,0.12)]"
                : "border-[var(--border)] bg-white/45 hover:bg-white/72"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--foreground)]">{preset.format}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{width} x {height}</p>
              </div>
              {active ? <Check className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" /> : null}
            </div>
            <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
              {preset.description}
            </p>
          </button>
        );
      })}
      {value === "Custom" ? (
        <div className="rounded-[1.1rem] border border-[var(--border)] bg-white/55 p-4 sm:col-span-2">
          <p className="font-semibold text-[var(--foreground)]">Custom canvas size</p>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Choose any practical export size. LaunchForge supports {customCanvasMin} to {customCanvasMax}px per side; larger custom sizes may fail in browser PNG export.
          </p>
          {customOutOfRange ? (
            <p className="mt-3 rounded-2xl border border-[rgba(155,113,48,0.24)] bg-[rgba(236,215,163,0.18)] px-3 py-2 text-xs font-semibold text-[var(--gold-deep)]">
              Use dimensions from {customCanvasMin} to {customCanvasMax}px before saving or exporting.
            </p>
          ) : customIsLarge ? (
            <p className="mt-3 rounded-2xl border border-[rgba(155,113,48,0.22)] bg-white/55 px-3 py-2 text-xs font-semibold text-[var(--muted)]">
              Large canvas selected. If export fails, lower the size or remove external images.
            </p>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="custom-canvas-width">Width</Label>
              <Input
                id="custom-canvas-width"
                type="number"
                min={customCanvasMin}
                max={customCanvasMax}
                value={customWidth}
                onChange={(event) => updateDimension("width", event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="custom-canvas-height">Height</Label>
              <Input
                id="custom-canvas-height"
                type="number"
                min={customCanvasMin}
                max={customCanvasMax}
                value={customHeight}
                onChange={(event) => updateDimension("height", event.target.value)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
