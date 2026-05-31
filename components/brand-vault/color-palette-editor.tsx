"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BrandVaultFormValues } from "@/lib/brand-vault/types";

const colorFields: Array<{
  key: keyof Pick<
    BrandVaultFormValues,
    "primaryColor" | "secondaryColor" | "accentColor" | "backgroundColor" | "textColor"
  >;
  label: string;
}> = [
  { key: "primaryColor", label: "Primary color" },
  { key: "secondaryColor", label: "Secondary color" },
  { key: "accentColor", label: "Accent color" },
  { key: "backgroundColor", label: "Background color" },
  { key: "textColor", label: "Text color" }
];

export function ColorPaletteEditor({
  values,
  onChange
}: {
  values: BrandVaultFormValues;
  onChange: (key: keyof BrandVaultFormValues, value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {colorFields.map((field) => (
        <div key={field.key} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
          <Label htmlFor={field.key}>{field.label}</Label>
          <div className="mt-3 grid grid-cols-[3.5rem_1fr] gap-3">
            <input
              id={`${field.key}-picker`}
              aria-label={`${field.label} picker`}
              type="color"
              value={values[field.key]}
              onChange={(event) => onChange(field.key, event.target.value.toUpperCase())}
              className="premium-focus h-12 w-full rounded-2xl border border-[var(--border)] bg-white/62 p-1"
            />
            <Input
              id={field.key}
              value={values[field.key]}
              onChange={(event) => onChange(field.key, event.target.value.toUpperCase())}
              placeholder="#11100D"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

