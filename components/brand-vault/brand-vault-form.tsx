"use client";

import { RotateCcw, Save, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { AssetUrlEditor } from "@/components/brand-vault/asset-url-editor";
import { BrandCompletionCard } from "@/components/brand-vault/brand-completion-card";
import { BrandPreviewCard } from "@/components/brand-vault/brand-preview-card";
import { ColorPaletteEditor } from "@/components/brand-vault/color-palette-editor";
import { HashtagEditor } from "@/components/brand-vault/hashtag-editor";
import { SocialLinksEditor } from "@/components/brand-vault/social-links-editor";
import { TaglineVariantsEditor } from "@/components/brand-vault/tagline-variants-editor";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createDefaultBrandProfile } from "@/lib/brand-vault/defaults";
import { saveBrandProfile } from "@/lib/brand-vault/firestore";
import { calculateBrandCompletion } from "@/lib/brand-vault/scoring";
import {
  brandTones,
  typographyStyles,
  visualStyles,
  type BrandSocialLinks,
  type BrandVaultFormValues,
  type BrandVaultProfile
} from "@/lib/brand-vault/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import type { LaunchProject } from "@/types/project";

const hexPattern = /^#[0-9A-Fa-f]{6}$/;
const urlPattern = /^https?:\/\/[^\s.]+\.[^\s]+/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function profileToForm(profile: BrandVaultProfile): BrandVaultFormValues {
  return {
    projectId: profile.projectId,
    ownerId: profile.ownerId,
    logoUrl: profile.logoUrl,
    primaryColor: profile.primaryColor,
    secondaryColor: profile.secondaryColor,
    accentColor: profile.accentColor,
    backgroundColor: profile.backgroundColor,
    textColor: profile.textColor,
    typographyStyle: profile.typographyStyle,
    visualStyle: profile.visualStyle,
    brandTone: profile.brandTone,
    defaultCta: profile.defaultCta,
    defaultHashtags: profile.defaultHashtags,
    socialLinks: profile.socialLinks,
    screenshots: profile.screenshots,
    taglineVariants: profile.taglineVariants,
    longDescription: profile.longDescription,
    brandNotes: profile.brandNotes
  };
}

function cleanHashtags(hashtags: string[]) {
  const seen = new Set<string>();
  return hashtags
    .map((tag) => tag.replace(/^#+/, "").trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 20);
}

function cleanValues(values: BrandVaultFormValues): BrandVaultFormValues {
  const trimSocial = Object.fromEntries(
    Object.entries(values.socialLinks).map(([key, value]) => [key, String(value || "").trim()])
  ) as BrandSocialLinks;

  return {
    ...values,
    logoUrl: values.logoUrl.trim(),
    primaryColor: values.primaryColor.trim().toUpperCase(),
    secondaryColor: values.secondaryColor.trim().toUpperCase(),
    accentColor: values.accentColor.trim().toUpperCase(),
    backgroundColor: values.backgroundColor.trim().toUpperCase(),
    textColor: values.textColor.trim().toUpperCase(),
    defaultCta: values.defaultCta.trim(),
    defaultHashtags: cleanHashtags(values.defaultHashtags),
    socialLinks: trimSocial,
    screenshots: values.screenshots
      .map((asset) => ({
        ...asset,
        title: asset.title.trim(),
        url: asset.url.trim()
      }))
      .filter((asset) => asset.title || asset.url)
      .slice(0, 12),
    taglineVariants: values.taglineVariants.map((tagline) => tagline.trim()).filter(Boolean).slice(0, 8),
    longDescription: values.longDescription.trim(),
    brandNotes: values.brandNotes.trim()
  };
}

function validateValues(values: BrandVaultFormValues) {
  const errors: string[] = [];
  const colorFields: Array<[string, string]> = [
    ["Primary color", values.primaryColor],
    ["Secondary color", values.secondaryColor],
    ["Accent color", values.accentColor],
    ["Background color", values.backgroundColor],
    ["Text color", values.textColor]
  ];

  colorFields.forEach(([label, value]) => {
    if (!hexPattern.test(value)) {
      errors.push(`${label} must be a valid hex color like #D6B76A.`);
    }
  });

  const urlFields: Array<[string, string]> = [
    ["Logo URL", values.logoUrl],
    ["Website", values.socialLinks.website],
    ["Instagram", values.socialLinks.instagram],
    ["YouTube", values.socialLinks.youtube],
    ["X / Twitter", values.socialLinks.x],
    ["LinkedIn", values.socialLinks.linkedin],
    ["GitHub", values.socialLinks.github],
    ["Product Hunt", values.socialLinks.productHunt],
    ["Discord", values.socialLinks.discord]
  ];

  urlFields.forEach(([label, value]) => {
    if (value && !urlPattern.test(value)) {
      errors.push(`${label} must start with http:// or https://.`);
    }
  });

  values.screenshots.forEach((asset) => {
    if (asset.url && !urlPattern.test(asset.url)) {
      errors.push(`${asset.title || "Asset"} URL must start with http:// or https://.`);
    }
  });

  if (values.socialLinks.supportEmail && !emailPattern.test(values.socialLinks.supportEmail)) {
    errors.push("Support email must be a valid email address.");
  }

  return errors;
}

export function BrandVaultForm({
  project,
  profile
}: {
  project: LaunchProject;
  profile: BrandVaultProfile | null;
}) {
  const initialValues = useMemo(
    () => (profile ? profileToForm(profile) : createDefaultBrandProfile(project)),
    [profile, project]
  );
  const [values, setValues] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const completion = calculateBrandCompletion(cleanValues(values));
  const hasChanges = JSON.stringify(cleanValues(values)) !== JSON.stringify(cleanValues(initialValues));

  function updateField<K extends keyof BrandVaultFormValues>(key: K, value: BrandVaultFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setSuccess("");
  }

  async function handleSave() {
    const nextValues = cleanValues(values);
    const nextErrors = validateValues(nextValues);
    setErrors(nextErrors);
    setSuccess("");

    if (nextErrors.length > 0) {
      return;
    }

    setSaving(true);
    try {
      await saveBrandProfile(nextValues);
      setValues(nextValues);
      setSuccess("Brand Vault saved. Caption Studio can reuse this profile now; Studio and Dispatch modules can reuse it later.");
    } catch (error) {
      setErrors([mapFirebaseError(error)]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6">
      {success ? <Alert variant="success">{success}</Alert> : null}
      {errors.length > 0 ? (
        <Alert variant="error">
          <ul className="list-inside list-disc">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
        <BrandCompletionCard score={completion.completionScore} level={completion.completionLevel} />
        <BrandPreviewCard project={project} values={{ ...values, ...completion, createdAt: null, updatedAt: null }} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Brand identity</h2>
          </div>
          <div className="mt-6 grid gap-5">
            <div>
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                value={values.logoUrl}
                onChange={(event) => updateField("logoUrl", event.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <ColorPaletteEditor values={values} onChange={(key, value) => updateField(key, value)} />
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="typographyStyle">Typography style</Label>
                <Select
                  id="typographyStyle"
                  value={values.typographyStyle}
                  onChange={(event) => updateField("typographyStyle", event.target.value as BrandVaultFormValues["typographyStyle"])}
                >
                  {typographyStyles.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="visualStyle">Visual style</Label>
                <Select
                  id="visualStyle"
                  value={values.visualStyle}
                  onChange={(event) => updateField("visualStyle", event.target.value as BrandVaultFormValues["visualStyle"])}
                >
                  {visualStyles.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="brandTone">Brand tone</Label>
                <Select
                  id="brandTone"
                  value={values.brandTone}
                  onChange={(event) => updateField("brandTone", event.target.value as BrandVaultFormValues["brandTone"])}
                >
                  {brandTones.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="defaultCta">Default CTA</Label>
              <Input
                id="defaultCta"
                value={values.defaultCta}
                onChange={(event) => updateField("defaultCta", event.target.value)}
                placeholder="Visit project"
              />
            </div>
            <div>
              <Label htmlFor="longDescription">Long product description</Label>
              <Textarea
                id="longDescription"
                value={values.longDescription}
                onChange={(event) => updateField("longDescription", event.target.value)}
                placeholder="Describe what this project does, who it helps, and why it matters."
              />
            </div>
            <div>
              <Label htmlFor="brandNotes">Brand notes</Label>
              <Textarea
                id="brandNotes"
                value={values.brandNotes}
                onChange={(event) => updateField("brandNotes", event.target.value)}
                placeholder="Voice, visual direction, launch promises, phrases to avoid, or internal brand guidance."
              />
            </div>
          </div>
        </Card>

        <div className="grid gap-5">
          <Card className="p-6">
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Hashtags</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Stored without # and displayed cleanly across future launch modules.
            </p>
            <div className="mt-5">
              <HashtagEditor
                hashtags={values.defaultHashtags}
                onChange={(hashtags) => updateField("defaultHashtags", hashtags)}
              />
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Tagline variants</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Keep reusable positioning lines ready for Caption Studio, posters, and public pages.
            </p>
            <div className="mt-5">
              <TaglineVariantsEditor
                taglines={values.taglineVariants}
                onChange={(taglines) => updateField("taglineVariants", taglines)}
              />
            </div>
          </Card>
        </div>
      </section>

      <Card className="p-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Social links</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          These links can prefill Caption Studio now and will support posters, Dispatch pages, and public launch pages later.
        </p>
        <div className="mt-6">
          <SocialLinksEditor
            links={values.socialLinks}
            onChange={(links) => updateField("socialLinks", links)}
          />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Screenshot and asset URLs</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Manual URLs only in this phase. File upload and storage can come later.
        </p>
        <div className="mt-6">
          <AssetUrlEditor assets={values.screenshots} onChange={(assets) => updateField("screenshots", assets)} />
        </div>
      </Card>

      <div className="sticky bottom-4 z-20 rounded-[1.5rem] border border-[var(--border)] bg-[rgba(255,248,236,0.94)] p-3 shadow-[0_18px_60px_rgba(42,33,22,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-[var(--muted)]">
            {hasChanges ? "Unsaved Brand Vault changes" : "Brand Vault is up to date"}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="secondary" onClick={() => setValues(initialValues)} disabled={!hasChanges || saving}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset changes
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving || !hasChanges}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Saving..." : "Save Brand Vault"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
