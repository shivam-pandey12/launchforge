"use client";

import Link from "next/link";
import { ArrowLeft, Clipboard, FileText, PlusCircle, RotateCcw, Save, Sparkles, Wand2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CaptionPreviewEditor } from "@/components/captions/caption-preview-editor";
import { HashtagField } from "@/components/captions/hashtag-field";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { SavedCaptionsList } from "@/components/captions/saved-captions-list";
import { TemplateCard } from "@/components/templates/template-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBrandVault } from "@/hooks/use-brand-vault";
import { useAuth } from "@/components/providers/auth-provider";
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProject } from "@/hooks/use-projects";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import { archiveCaption, duplicateCaption, incrementCaptionCopyCount, saveCaption } from "@/lib/captions/firestore";
import { createDefaultCaptionForm, generateCaptionContent } from "@/lib/captions/generate";
import { getPlatformGuidance, platformLimits } from "@/lib/captions/platforms";
import { captionTemplates, getCaptionTemplateByKey, getTemplateFor } from "@/lib/captions/templates";
import {
  captionPlatforms,
  captionTones,
  captionTypes,
  type Caption,
  type CaptionFormValues,
  type CaptionPlatform,
  type CaptionTone,
  type CaptionType
} from "@/lib/captions/types";
import { normalizeHashtags } from "@/lib/captions/utils";
import { canUseFeature, getEffectivePlan, getUpgradeMessage } from "@/lib/billing/plans";
import { incrementUsage } from "@/lib/billing/usage";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { canUseTemplate, getLockedTemplateMessage } from "@/lib/templates/access";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { logTemplateUsage } from "@/lib/templates/usage";
import type { LaunchProject } from "@/types/project";
import type { UserProfile } from "@/types/user";

function captionToForm(caption: Caption): CaptionFormValues {
  return {
    captionId: caption.id,
    title: caption.title,
    captionType: caption.captionType,
    platform: caption.platform,
    tone: caption.tone,
    templateKey: caption.templateKey,
    variables: caption.variables,
    hashtags: caption.hashtags,
    content: caption.content
  };
}

async function copyToClipboard(content: string) {
  if (!navigator?.clipboard) {
    throw new Error("Clipboard is not available in this browser.");
  }

  await navigator.clipboard.writeText(content);
}

function CaptionVariantComparison({
  values,
  profile
}: {
  values: CaptionFormValues;
  profile: UserProfile | null | undefined;
}) {
  const variants = captionTemplates
    .filter((item) => item.templateKey === values.templateKey || item.platform === values.platform || item.captionType === values.captionType)
    .slice(0, 4);

  return (
    <div className="mt-6 rounded-[1.25rem] border border-[var(--border)] bg-white/42 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-semibold text-[var(--foreground)]">Variant comparison</h3>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Compare deterministic template outputs before replacing the editable caption.
          </p>
        </div>
        <Badge variant="soft">{values.platform}</Badge>
      </div>
      <div className="mt-4 grid gap-3">
        {variants.map((variant) => {
          const metadata = getTemplateMetadata(variant.templateKey, "captions") || legacyTemplateMetadata(variant.templateKey, "captions");
          const content = generateCaptionContent({
            ...values,
            captionType: variant.captionType,
            platform: variant.platform,
            tone: variant.tone || values.tone,
            templateKey: variant.templateKey
          });
          const locked = !canUseTemplate(metadata, profile);

          return (
            <div key={variant.templateKey} className="rounded-2xl border border-[var(--border)] bg-white/52 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <Badge variant={variant.templateKey === values.templateKey ? "gold" : "outline"}>
                    {variant.templateKey === values.templateKey ? "Current" : variant.platform}
                  </Badge>
                  {locked ? <Badge variant="outline">Preview only</Badge> : null}
                </div>
                <span className="text-xs font-semibold text-[var(--muted)]">{content.length} chars</span>
              </div>
              <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-[var(--foreground)]">
                {content}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CaptionStudioWorkspace({
  project,
  brandProfile,
  brandError,
  captionsError,
  captions,
  requestedTemplateKey
}: {
  project: LaunchProject;
  brandProfile: BrandVaultProfile | null;
  brandError: string | null;
  captionsError: string | null;
  captions: Caption[];
  requestedTemplateKey?: string;
}) {
  const { user, profile } = useAuth();
  const initialValues = (() => {
    const base = createDefaultCaptionForm(project, brandProfile);
    const requestedTemplate = requestedTemplateKey ? getCaptionTemplateByKey(requestedTemplateKey) : null;
    if (!requestedTemplate) return base;
    return {
      ...base,
      title: `${project.projectName} ${requestedTemplate.title}`,
      captionType: requestedTemplate.captionType,
      platform: requestedTemplate.platform,
      tone: requestedTemplate.tone || base.tone,
      templateKey: requestedTemplate.templateKey
    };
  })();
  const initialContent = generateCaptionContent(initialValues);
  const [values, setValues] = useState<CaptionFormValues>({ ...initialValues, content: initialContent });
  const [generatedBase, setGeneratedBase] = useState(initialContent);
  const [templateQuery, setTemplateQuery] = useState("");
  const [templateCategory, setTemplateCategory] = useState("all");
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error" | "info" | "warning"; text: string } | null>(null);

  const template = getTemplateFor(values.captionType, values.platform, values.templateKey);
  const templateMetadata =
    getTemplateMetadata(template.templateKey, "captions") || legacyTemplateMetadata(template.templateKey, "captions");
  const templateLocked = !canUseTemplate(templateMetadata, profile);
  const templateLockMessage = templateLocked ? getLockedTemplateMessage(templateMetadata) : "";
  const effectivePlan = getEffectivePlan(profile);
  const activeCaptions = captions.filter((caption) => caption.status !== "Archived");
  const copiedTotal = captions.reduce((total, caption) => total + caption.copiedCount, 0);
  const captionTemplateMetadata = captionTemplates
    .map((item) => getTemplateMetadata(item.templateKey, "captions") || legacyTemplateMetadata(item.templateKey, "captions"))
    .filter((item) => {
      const q = templateQuery.trim().toLowerCase();
      return (
        (templateCategory === "all" || item.category === templateCategory) &&
        (!q || `${item.title} ${item.description} ${item.tags.join(" ")} ${item.supportedPlatforms?.join(" ") || ""}`.toLowerCase().includes(q))
      );
    });
  const captionCategories = Array.from(new Set(captionTemplates.map((item) => item.category || "Caption"))).sort();

  function updateValues(nextValues: CaptionFormValues) {
    setValues(nextValues);
    setMessage(null);
  }

  function updateGeneratedValues(nextValues: CaptionFormValues) {
    const content = generateCaptionContent(nextValues);
    setValues({ ...nextValues, content });
    setGeneratedBase(content);
    setMessage(null);
  }

  function selectTemplate(templateKey: string) {
    const nextTemplate = getCaptionTemplateByKey(templateKey);
    if (!nextTemplate) return;
    const metadata = getTemplateMetadata(nextTemplate.templateKey, "captions") || legacyTemplateMetadata(nextTemplate.templateKey, "captions");
    const allowed = canUseTemplate(metadata, profile);
    const nextValues = {
      ...values,
      title: values.captionId ? values.title : `${project.projectName} ${nextTemplate.title}`,
      captionType: nextTemplate.captionType,
      platform: nextTemplate.platform,
      tone: nextTemplate.tone || values.tone,
      templateKey: nextTemplate.templateKey
    };
    const nextContent = generateCaptionContent(nextValues);
    setValues({ ...nextValues, content: nextContent });
    setGeneratedBase(nextContent);
    setMessage({
      type: allowed ? "success" : "warning",
      text: allowed
        ? `${nextTemplate.title} selected and preview generated.`
        : `${nextTemplate.title} preview generated. Upgrade before saving, duplicating, or publishing with it.`
    });
    if (user) {
      void logTemplateUsage({
        userId: user.uid,
        projectId: project.id,
        module: "captions",
        templateKey: nextTemplate.templateKey,
        action: "selected",
        planAtUse: getEffectivePlan(profile)
      }).catch(() => undefined);
    }
  }

  function selectTypeAndPlatform(type: CaptionType, platform: CaptionPlatform) {
    const nextTemplate = getTemplateFor(type, platform);
    updateGeneratedValues({
      ...values,
      captionType: nextTemplate.captionType,
      platform: nextTemplate.platform,
      tone: nextTemplate.tone || values.tone,
      templateKey: nextTemplate.templateKey
    });
  }

  function updateVariable(key: keyof CaptionFormValues["variables"], value: string) {
    updateGeneratedValues({ ...values, variables: { ...values.variables, [key]: value } });
  }

  function handleGenerate() {
    if (templateLocked) {
      const previewContent = generateCaptionContent(values);
      setValues({ ...values, content: previewContent });
      setGeneratedBase(previewContent);
      setMessage({ type: "warning", text: `${templateLockMessage} Preview is updated, but saving remains locked.` });
      return;
    }

    const content = generateCaptionContent(values);
    setGeneratedBase(content);
    updateValues({ ...values, content });
    if (user) {
      void logTemplateUsage({
        userId: user.uid,
        projectId: project.id,
        module: "captions",
        templateKey: values.templateKey,
        action: "generated",
        planAtUse: effectivePlan
      }).catch(() => undefined);
    }
  }

  function handleReset() {
    updateValues({ ...values, content: generatedBase || generateCaptionContent(values) });
  }

  function handleNewCaption() {
    const content = generateCaptionContent(initialValues);
    setValues({ ...initialValues, content });
    setGeneratedBase(content);
    setMessage({ type: "info", text: "Started a fresh caption draft from project defaults." });
  }

  async function handleCopySaved(caption: Caption) {
    setBusy(true);
    setMessage(null);
    try {
      await copyToClipboard(caption.content);
      await incrementCaptionCopyCount(project.id, caption.id);
      setMessage({ type: "success", text: "Caption copied and copy count updated." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyCurrent() {
    setCopying(true);
    setMessage(null);
    try {
      await copyToClipboard(values.content);
      if (values.captionId) {
        await incrementCaptionCopyCount(project.id, values.captionId);
      }
      setMessage({ type: "success", text: values.captionId ? "Saved caption copied." : "Generated caption copied." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setCopying(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      if (templateLocked) {
        setMessage({ type: "warning", text: templateLockMessage });
        return;
      }
      if (!values.captionId && !canUseFeature({ featureKey: "save_caption", used: activeCaptions.length, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("save_caption") });
        return;
      }

      const nextValues = { ...values, hashtags: normalizeHashtags(values.hashtags) };
      const captionId = await saveCaption(project.id, project.ownerId, nextValues);
      if (!values.captionId && user) {
        await incrementUsage(user.uid, "captionsCreated").catch(() => undefined);
      }
      if (user) {
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "captions",
          templateKey: nextValues.templateKey,
          action: "saved",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      setValues({ ...nextValues, captionId });
      setMessage({ type: "success", text: "Caption saved to this project." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(caption: Caption) {
    setBusy(true);
    setMessage(null);
    try {
      const duplicateTemplate = getTemplateMetadata(caption.templateKey, "captions") || legacyTemplateMetadata(caption.templateKey, "captions");
      if (!canUseTemplate(duplicateTemplate, profile)) {
        setMessage({ type: "warning", text: getLockedTemplateMessage(duplicateTemplate) });
        return;
      }
      if (!canUseFeature({ featureKey: "save_caption", used: activeCaptions.length, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("save_caption") });
        return;
      }

      await duplicateCaption(project.id, project.ownerId, caption);
      if (user) {
        await incrementUsage(user.uid, "captionsCreated").catch(() => undefined);
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "captions",
          templateKey: caption.templateKey,
          action: "saved",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      setMessage({ type: "success", text: "Caption duplicated." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive(caption: Caption) {
    const confirmed = window.confirm(`Archive "${caption.title}"?`);
    if (!confirmed) return;

    setBusy(true);
    setMessage(null);
    try {
      await archiveCaption(project.id, caption.id);
      if (values.captionId === caption.id) {
        const content = generateCaptionContent(initialValues);
        setValues({ ...initialValues, content });
        setGeneratedBase(content);
      }
      setMessage({ type: "success", text: "Caption archived." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Caption Studio`}
        title={project.projectName}
        description="Generate deterministic launch and update captions from templates, project data, and Brand Vault values. No AI is used."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to overview
        </Link>
        <Badge variant={brandProfile ? "gold" : "soft"}>
          {brandProfile ? "Brand powered" : "Project defaults"}
        </Badge>
        <Badge variant="soft">{activeCaptions.length} saved</Badge>
        <Badge variant="outline">{copiedTotal} copied</Badge>
      </div>

      <Alert variant="info">
        Caption templates create reusable launch copy. Save the caption first, then use it in Launch Studio for a visual asset or Dispatch for a public update.
      </Alert>
      {message ? <Alert variant={message.type}>{message.text}</Alert> : null}
      {message?.type === "warning" && message.text.includes("Upgrade") ? <UpgradePrompt message={message.text} /> : null}
      {brandError ? <Alert variant="warning">{brandError}</Alert> : null}
      {captionsError ? <Alert variant="error">{captionsError}</Alert> : null}
      {templateLocked ? (
        <Alert variant="warning">
          You are previewing a {templateMetadata.planRequired.toUpperCase()} template while your current plan is {effectivePlan.toUpperCase()}. You can edit and copy the preview, but saving or duplicating with this template is locked.
        </Alert>
      ) : null}

      <div className="sticky top-3 z-30 rounded-[1.35rem] border border-[var(--border)] bg-[rgba(255,248,236,0.94)] p-3 shadow-[0_18px_44px_rgba(42,33,22,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold-deep)]">
              Caption actions
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                {templateMetadata.title}
              </span>
              <Badge variant={templateLocked ? "outline" : "gold"}>
                {templateLocked ? "Preview only" : values.captionId ? "Editing saved caption" : "Ready to save"}
              </Badge>
              <Badge variant="soft">{effectivePlan.toUpperCase()} plan</Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={handleNewCaption}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              New draft
            </Button>
            <Button type="button" variant="secondary" onClick={handleGenerate}>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              {templateLocked ? "Refresh preview" : "Regenerate"}
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
            <Button type="button" variant="secondary" onClick={handleCopyCurrent} disabled={!values.content.trim() || copying}>
              <Clipboard className="h-4 w-4" aria-hidden="true" />
              {copying ? "Copying..." : "Copy"}
            </Button>
            <Button type="button" onClick={handleSave} disabled={!values.content.trim() || saving || templateLocked}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Saving..." : values.captionId ? "Save update" : "Save caption"}
            </Button>
          </div>
        </div>
      </div>

      {values.captionId ? (
        <Card className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Badge variant="gold">Saved caption ready</Badge>
              <h2 className="mt-3 font-display text-2xl font-semibold text-[var(--foreground)]">
                Send this caption into the next launch step.
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Use Launch Studio when you need a poster/card. Use Dispatch when you want a public launch or update post.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/dashboard/projects/${project.id}/launch-studio?captionId=${values.captionId}`}
                className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
              >
                Use in Launch Studio
              </Link>
              <Link
                href={`/dashboard/projects/${project.id}/dispatch?captionId=${values.captionId}`}
                className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/68 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white"
              >
                Draft Dispatch post
              </Link>
            </div>
          </div>
        </Card>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6">
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Template setup</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Choose the caption type, channel, and tone, then fill the structured fields. Setup changes refresh the caption preview automatically.
          </p>
          <div className="mt-6 rounded-[1.25rem] border border-[var(--border)] bg-white/42 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-[var(--foreground)]">Template gallery</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Preview every template. Premium selections stay locked until your plan allows use.</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input value={templateQuery} onChange={(event) => setTemplateQuery(event.target.value)} placeholder="Search templates" aria-label="Search caption templates" />
                <Select value={templateCategory} onChange={(event) => setTemplateCategory(event.target.value)} aria-label="Filter caption template category">
                  <option value="all">All categories</option>
                  {captionCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                </Select>
              </div>
            </div>
            <div className="mt-4 grid max-h-[34rem] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              {captionTemplateMetadata.map((metadata) => (
                <TemplateCard
                  key={metadata.templateKey}
                  template={metadata}
                  active={metadata.templateKey === values.templateKey}
                  locked={!canUseTemplate(metadata, profile)}
                  compact
                  actionLabel={
                    metadata.templateKey === values.templateKey
                      ? "Selected"
                      : canUseTemplate(metadata, profile)
                        ? "Use template"
                        : "Preview template"
                  }
                  onAction={() => selectTemplate(metadata.templateKey)}
                />
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="captionType">Caption type</Label>
                <Select
                  id="captionType"
                  value={values.captionType}
                  onChange={(event) => selectTypeAndPlatform(event.target.value as CaptionType, values.platform)}
                >
                  {captionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="platform">Platform</Label>
                <Select
                  id="platform"
                  value={values.platform}
                  onChange={(event) => selectTypeAndPlatform(values.captionType, event.target.value as CaptionPlatform)}
                >
                  {captionPlatforms.map((platform) => <option key={platform} value={platform}>{platform}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tone">Tone</Label>
                <Select
                  id="tone"
                  value={values.tone}
                  onChange={(event) => updateGeneratedValues({ ...values, tone: event.target.value as CaptionTone })}
                >
                  {captionTones.map((tone) => <option key={tone} value={tone}>{tone}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="captionTitle">Caption title</Label>
                <Input
                  id="captionTitle"
                  value={values.title}
                  onChange={(event) => updateValues({ ...values, title: event.target.value })}
                />
              </div>
            </div>
            <Alert variant="info">
              {template.description} Recommended max: {platformLimits[values.platform]} characters. {getPlatformGuidance(values.platform)}
            </Alert>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["headline", "Headline"],
                ["audience", "Audience"],
                ["launchDate", "Launch date"],
                ["version", "Version"],
                ["featureOne", "Feature 1"],
                ["featureTwo", "Feature 2"],
                ["featureThree", "Feature 3"],
                ["cta", "CTA"],
                ["link", "Link"]
              ].map(([key, label]) => (
                <div key={key}>
                  <Label htmlFor={key}>{label}</Label>
                  <Input
                    id={key}
                    value={values.variables[key as keyof CaptionFormValues["variables"]]}
                    onChange={(event) => updateVariable(key as keyof CaptionFormValues["variables"], event.target.value)}
                  />
                </div>
              ))}
            </div>
            <div>
              <Label htmlFor="tagline">Tagline</Label>
              <Input
                id="tagline"
                value={values.variables.tagline}
                onChange={(event) => updateVariable("tagline", event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="updateSummary">Update summary</Label>
              <Textarea
                id="updateSummary"
                value={values.variables.updateSummary}
                onChange={(event) => updateVariable("updateSummary", event.target.value)}
                placeholder="Describe what changed, launched, opened, or improved."
              />
            </div>
            <div>
              <Label htmlFor="customNote">Custom note</Label>
              <Textarea
                id="customNote"
                value={values.variables.customNote}
                onChange={(event) => updateVariable("customNote", event.target.value)}
                placeholder="Add a human detail, founder note, timeline, or extra context."
              />
            </div>
            <HashtagField
              hashtags={values.hashtags}
              onChange={(hashtags) => updateGeneratedValues({ ...values, hashtags })}
            />
          </div>
        </Card>

        <Card className="p-6">
          <CaptionPreviewEditor
            values={values}
            onContentChange={(content) => updateValues({ ...values, content })}
            onGenerate={handleGenerate}
            onReset={handleReset}
            onCopy={handleCopyCurrent}
            onSave={handleSave}
            saving={saving}
            copying={copying}
            generateDisabled={false}
            saveDisabled={templateLocked}
            disabledReason={templateLocked ? templateLockMessage : undefined}
          />
          <CaptionVariantComparison values={values} profile={profile} />
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Brand Vault helper</h2>
          </div>
          {brandProfile ? (
            <div className="mt-5 grid gap-3 text-sm">
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <span className="font-semibold text-[var(--foreground)]">Tone:</span> {brandProfile.brandTone}
              </p>
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <span className="font-semibold text-[var(--foreground)]">CTA:</span> {brandProfile.defaultCta}
              </p>
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <span className="font-semibold text-[var(--foreground)]">Hashtags:</span>{" "}
                {brandProfile.defaultHashtags.length ? brandProfile.defaultHashtags.map((tag) => `#${tag}`).join(" ") : "None saved"}
              </p>
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <span className="font-semibold text-[var(--foreground)]">Website:</span>{" "}
                {brandProfile.socialLinks.website || project.websiteUrl || "Not set"}
              </p>
            </div>
          ) : (
            <Alert variant="warning" className="mt-5">
              Set up Brand Vault to prefill tone, hashtags, CTA, tagline variants, and launch identity.
            </Alert>
          )}
          <Link
            href={`/dashboard/projects/${project.id}/brand-vault`}
            className="mt-5 inline-flex text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline"
          >
            Open Brand Vault
          </Link>
        </Card>
        <SavedCaptionsList
          captions={captions}
          busy={busy}
          projectId={project.id}
          onEdit={(caption) => {
            setValues(captionToForm(caption));
            setGeneratedBase(caption.content);
            setMessage({ type: "info", text: `Editing ${caption.title}.` });
          }}
          onCopy={handleCopySaved}
          onDuplicate={handleDuplicate}
          onArchive={handleArchive}
        />
      </section>
    </div>
  );
}

export function CaptionStudioClient({ projectId }: { projectId: string }) {
  const searchParams = useSearchParams();
  const requestedTemplateKey = searchParams.get("template") || "";
  const { loading: authLoading, error: authError } = useAuth();
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const { profile: brandProfile, loading: brandLoading, error: brandError } = useBrandVault(project);
  const { captions, loading: captionsLoading, error: captionsError } = useProjectCaptions(project);

  if (authLoading) {
    return <LoadingState title="Checking your plan" description="Loading your session and template access before opening Caption Studio." />;
  }

  if (authError) {
    return <Alert variant="error">{authError}</Alert>;
  }

  if (projectLoading) {
    return <LoadingState title="Opening Caption Studio" description="Loading this project's caption workspace." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={FileText}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  if (brandLoading || captionsLoading) {
    return <LoadingState title="Loading Caption Studio" description="Preparing project, Brand Vault, and saved captions." />;
  }

  return (
    <CaptionStudioWorkspace
      key={`${project.id}-${brandProfile?.updatedAt?.toMillis() || "default"}-${requestedTemplateKey || "template-default"}`}
      project={project}
      brandProfile={brandProfile}
      brandError={brandError}
      captionsError={captionsError}
      captions={captions}
      requestedTemplateKey={requestedTemplateKey}
    />
  );
}
