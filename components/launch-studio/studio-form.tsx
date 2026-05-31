"use client";

import { Palette } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { brandTones, typographyStyles, visualStyles } from "@/lib/brand-vault/types";
import { designTypes, type LaunchDesignFormValues, type LaunchDesignType } from "@/lib/launch-studio/types";

function ColorField({
  id,
  label,
  value,
  onChange
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-2 flex gap-2 rounded-2xl border border-[var(--border)] bg-white/55 p-2">
        <input
          aria-label={`${label} picker`}
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#11100D"}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 shrink-0 rounded-xl border border-[var(--border)] bg-transparent"
        />
        <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} className="h-10 border-0 bg-transparent px-2 shadow-none" />
      </div>
    </div>
  );
}

export function StudioForm({
  values,
  captions,
  onChange
}: {
  values: LaunchDesignFormValues;
  captions: Array<{ id: string; title: string }>;
  onChange: (values: LaunchDesignFormValues) => void;
}) {
  function update(nextValues: Partial<LaunchDesignFormValues>) {
    onChange({ ...values, ...nextValues });
  }

  function updateContent(key: keyof LaunchDesignFormValues["content"], value: string) {
    update({ content: { ...values.content, [key]: value } });
  }

  function updateStyle(key: keyof LaunchDesignFormValues["style"], value: string) {
    update({ style: { ...values.style, [key]: value } });
  }

  function updateAssets(key: keyof LaunchDesignFormValues["assets"], value: string) {
    update({ assets: { ...values.assets, [key]: value } });
  }

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Studio setup</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Compose the saved design data that powers the live canvas preview.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="design-title">Design title</Label>
          <Input id="design-title" value={values.title} onChange={(event) => update({ title: event.target.value })} />
        </div>
        <div>
          <Label htmlFor="design-type">Design type</Label>
          <Select id="design-type" value={values.designType} onChange={(event) => update({ designType: event.target.value as LaunchDesignType })}>
            {designTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="linked-caption">Linked caption</Label>
          <Select id="linked-caption" value={values.linkedCaptionId} onChange={(event) => update({ linkedCaptionId: event.target.value })}>
            <option value="">No linked caption</option>
            {captions.map((caption) => <option key={caption.id} value={caption.id}>{caption.title}</option>)}
          </Select>
        </div>
        <div>
          <Label htmlFor="badge-text">Badge text</Label>
          <Input id="badge-text" value={values.content.badgeText} onChange={(event) => updateContent("badgeText", event.target.value)} />
        </div>
      </div>

      <div className="grid gap-4">
        <div>
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" value={values.content.headline} onChange={(event) => updateContent("headline", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="subheading">Subheading</Label>
          <Textarea id="subheading" value={values.content.subheading} onChange={(event) => updateContent("subheading", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="body">Body / caption excerpt</Label>
          <Textarea id="body" value={values.content.body} onChange={(event) => updateContent("body", event.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["featureOne", "Feature 1"],
          ["featureTwo", "Feature 2"],
          ["featureThree", "Feature 3"]
        ].map(([key, label]) => (
          <div key={key}>
            <Label htmlFor={key}>{label}</Label>
            <Input
              id={key}
              value={values.content[key as keyof LaunchDesignFormValues["content"]]}
              onChange={(event) => updateContent(key as keyof LaunchDesignFormValues["content"], event.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="cta">CTA</Label>
          <Input id="cta" value={values.content.cta} onChange={(event) => updateContent("cta", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="url">URL</Label>
          <Input id="url" value={values.content.url} onChange={(event) => updateContent("url", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="footerText">Footer text</Label>
          <Input id="footerText" value={values.content.footerText} onChange={(event) => updateContent("footerText", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="logoUrl">Logo URL</Label>
          <Input id="logoUrl" value={values.assets.logoUrl} onChange={(event) => updateAssets("logoUrl", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="screenshotUrl">Screenshot URL</Label>
          <Input id="screenshotUrl" value={values.assets.screenshotUrl} onChange={(event) => updateAssets("screenshotUrl", event.target.value)} />
        </div>
        <div>
          <Label htmlFor="backgroundImageUrl">Background image URL</Label>
          <Input id="backgroundImageUrl" value={values.assets.backgroundImageUrl} onChange={(event) => updateAssets("backgroundImageUrl", event.target.value)} />
        </div>
      </div>

      <div className="rounded-[1.2rem] border border-[var(--border)] bg-white/45 p-4">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
          <h3 className="font-semibold text-[var(--foreground)]">Brand styling</h3>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ColorField id="primaryColor" label="Primary" value={values.style.primaryColor} onChange={(value) => updateStyle("primaryColor", value)} />
          <ColorField id="secondaryColor" label="Secondary" value={values.style.secondaryColor} onChange={(value) => updateStyle("secondaryColor", value)} />
          <ColorField id="accentColor" label="Accent" value={values.style.accentColor} onChange={(value) => updateStyle("accentColor", value)} />
          <ColorField id="backgroundColor" label="Background" value={values.style.backgroundColor} onChange={(value) => updateStyle("backgroundColor", value)} />
          <ColorField id="textColor" label="Text" value={values.style.textColor} onChange={(value) => updateStyle("textColor", value)} />
          <div>
            <Label htmlFor="typographyStyle">Typography</Label>
            <Select id="typographyStyle" value={values.style.typographyStyle} onChange={(event) => updateStyle("typographyStyle", event.target.value)}>
              {typographyStyles.map((style) => <option key={style} value={style}>{style}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="visualStyle">Visual style</Label>
            <Select id="visualStyle" value={values.style.visualStyle} onChange={(event) => updateStyle("visualStyle", event.target.value)}>
              {visualStyles.map((style) => <option key={style} value={style}>{style}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="brandTone">Brand tone</Label>
            <Select id="brandTone" value={values.style.brandTone} onChange={(event) => updateStyle("brandTone", event.target.value)}>
              {brandTones.map((tone) => <option key={tone} value={tone}>{tone}</option>)}
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
