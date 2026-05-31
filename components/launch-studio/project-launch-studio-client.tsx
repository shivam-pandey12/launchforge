"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, Copy, Download, FileText, Palette, RotateCcw, Save, Sparkles } from "lucide-react";
import { DesignCanvas } from "@/components/launch-studio/design-canvas";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { FormatSelector } from "@/components/launch-studio/format-selector";
import { SavedDesignsList } from "@/components/launch-studio/saved-designs-list";
import { StudioForm } from "@/components/launch-studio/studio-form";
import { TemplateSelector } from "@/components/launch-studio/template-selector";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBrandVault } from "@/hooks/use-brand-vault";
import { useAuth } from "@/components/providers/auth-provider";
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProjectLaunchDesigns } from "@/hooks/use-launch-designs";
import { useProject } from "@/hooks/use-projects";
import { useUsage } from "@/hooks/use-usage";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import { incrementCaptionCopyCount } from "@/lib/captions/firestore";
import type { Caption } from "@/lib/captions/types";
import { createDefaultDesign, applyCaptionToDesign } from "@/lib/launch-studio/defaults";
import { customCanvasLargeWarning, customCanvasMax, customCanvasMin, getCanvasPreset } from "@/lib/launch-studio/formats";
import { canUseFeature, getEffectivePlan, getUpgradeMessage } from "@/lib/billing/plans";
import { incrementUsage } from "@/lib/billing/usage";
import { exportDesignNodeAsPng } from "@/lib/launch-studio/export";
import {
  archiveLaunchDesign,
  designToFormValues,
  duplicateLaunchDesign,
  incrementLaunchDesignExportCount,
  saveLaunchDesign
} from "@/lib/launch-studio/firestore";
import { getLaunchTemplate } from "@/lib/launch-studio/templates";
import type { LaunchDesign, LaunchDesignFormValues, LaunchTemplateKey } from "@/lib/launch-studio/types";
import { isHexColor } from "@/lib/launch-studio/utils";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { canUseTemplate, getLockedTemplateMessage } from "@/lib/templates/access";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { logTemplateUsage } from "@/lib/templates/usage";
import { getContrastWarning } from "@/lib/brand-vault/contrast";
import type { LaunchProject } from "@/types/project";

async function copyToClipboard(content: string) {
  if (!navigator?.clipboard) {
    throw new Error("Clipboard is not available in this browser.");
  }
  await navigator.clipboard.writeText(content);
}

function validateDesign(values: LaunchDesignFormValues) {
  const colors = [
    values.style.primaryColor,
    values.style.secondaryColor,
    values.style.accentColor,
    values.style.backgroundColor,
    values.style.textColor
  ];

  if (!colors.every(isHexColor)) {
    return "Use valid six-digit hex colors such as #D6B76A.";
  }

  if (!values.content.headline.trim()) {
    return "Add a headline before saving the design.";
  }

  return null;
}

function LaunchStudioWorkspace({
  project,
  brandProfile,
  brandError,
  captionsError,
  designsError,
  captions,
  designs
}: {
  project: LaunchProject;
  brandProfile: BrandVaultProfile | null;
  brandError: string | null;
  captionsError: string | null;
  designsError: string | null;
  captions: Caption[];
  designs: LaunchDesign[];
}) {
  const { user, profile } = useAuth();
  const { usage } = useUsage();
  const searchParams = useSearchParams();
  const requestedTemplateKey = searchParams.get("template") as LaunchTemplateKey | null;
  const requestedCaptionId = searchParams.get("captionId") || "";
  const activeCaptions = captions.filter((caption) => caption.status !== "Archived");
  const initialDesign = (() => {
    const requestedCaption = activeCaptions.find((caption) => caption.id === requestedCaptionId) || null;
    const base = createDefaultDesign(project, brandProfile, requestedCaption || activeCaptions[0] || null);
    const requested = requestedTemplateKey ? getLaunchTemplate(requestedTemplateKey) : null;
    if (!requested || requested.templateKey === base.templateKey) return base;
    return {
      ...base,
      templateKey: requested.templateKey,
      designType: requested.designType,
      title: `${project.projectName} ${requested.title}`,
      content: {
        ...base.content,
        badgeText: requested.defaultContent.badgeText || base.content.badgeText,
        footerText: requested.defaultContent.footerText || base.content.footerText
      },
      style: {
        ...base.style,
        layoutStyle: requested.layoutConfig.layoutStyle,
        visualStyle: requested.visualStyle,
        brandTone: requested.recommendedTone,
        backgroundPattern: requested.layoutConfig.backgroundPattern,
        borderStyle: requested.layoutConfig.borderStyle
      }
    };
  })();
  const [values, setValues] = useState<LaunchDesignFormValues>(initialDesign);
  const [savedBase, setSavedBase] = useState<LaunchDesignFormValues>(initialDesign);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error" | "info" | "warning"; text: string } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const activeDesigns = designs.filter((design) => design.status !== "Archived");
  const totalExports = designs.reduce((total, design) => total + design.exportedCount, 0);
  const selectedTemplateMetadata =
    getTemplateMetadata(values.templateKey, "launch-studio") || legacyTemplateMetadata(values.templateKey, "launch-studio");
  const selectedTemplateLocked = !canUseTemplate(selectedTemplateMetadata, profile);
  const selectedTemplateLockMessage = selectedTemplateLocked ? getLockedTemplateMessage(selectedTemplateMetadata) : "";
  const externalAssetCount = [values.assets.logoUrl, values.assets.screenshotUrl, values.assets.backgroundImageUrl, values.assets.iconUrl].filter(Boolean).length;
  const contrastWarning = getContrastWarning(values.style.textColor, values.style.backgroundColor);
  const activeCanvasPreset = getCanvasPreset(values.format, values.customWidth, values.customHeight);
  const customCanvasInvalid =
    values.format === "Custom" &&
    (
      values.customWidth < customCanvasMin ||
      values.customWidth > customCanvasMax ||
      values.customHeight < customCanvasMin ||
      values.customHeight > customCanvasMax
    );
  const customCanvasLarge =
    values.format === "Custom" &&
    (values.customWidth > customCanvasLargeWarning || values.customHeight > customCanvasLargeWarning);

  function updateValues(nextValues: LaunchDesignFormValues) {
    const linkedCaption = activeCaptions.find((caption) => caption.id === nextValues.linkedCaptionId) || null;
    const captionAwareValues =
      nextValues.linkedCaptionId !== values.linkedCaptionId
        ? applyCaptionToDesign(nextValues, linkedCaption)
        : nextValues;
    setValues(captionAwareValues);
    setMessage(null);
  }

  function applyTemplate(templateKey: LaunchTemplateKey) {
    const template = getLaunchTemplate(templateKey);
    updateValues({
      ...values,
      templateKey,
      designType: template.designType,
      content: {
        ...values.content,
        badgeText: values.content.badgeText || template.defaultContent.badgeText || "",
        footerText: values.content.footerText || template.defaultContent.footerText || ""
      },
      style: {
        ...values.style,
        layoutStyle: template.layoutConfig.layoutStyle,
        visualStyle: template.visualStyle,
        brandTone: template.recommendedTone,
        backgroundPattern: template.layoutConfig.backgroundPattern,
        borderStyle: template.layoutConfig.borderStyle
      }
    });
    if (user) {
      void logTemplateUsage({
        userId: user.uid,
        projectId: project.id,
        module: "launch-studio",
        templateKey,
        action: "selected",
        planAtUse: getEffectivePlan(profile)
      }).catch(() => undefined);
    }
  }

  async function handleSave() {
    const validation = validateDesign(values);
    if (validation) {
      setMessage({ type: "error", text: validation });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      if (selectedTemplateLocked) {
        setMessage({ type: "warning", text: selectedTemplateLockMessage });
        return;
      }
      if (customCanvasInvalid) {
        setMessage({ type: "warning", text: `Custom canvas must be between ${customCanvasMin} and ${customCanvasMax}px per side.` });
        return;
      }
      if (!values.designId && !canUseFeature({ featureKey: "save_launch_design", used: activeDesigns.length, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("save_launch_design") });
        return;
      }

      const designId = await saveLaunchDesign(project.id, project.ownerId, values);
      if (!values.designId && user) {
        await incrementUsage(user.uid, "designsCreated").catch(() => undefined);
      }
      if (user) {
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "launch-studio",
          templateKey: values.templateKey,
          action: "saved",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      const nextValues = { ...values, designId, status: "Saved" as const };
      setValues(nextValues);
      setSavedBase(nextValues);
      setMessage({ type: "success", text: "Launch design saved to this project." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setSaving(false);
    }
  }

  async function handleExport(designId = values.designId, title = values.title) {
    if (!canvasRef.current) return;

    setExporting(true);
    setMessage(null);
    try {
      if (selectedTemplateLocked) {
        setMessage({ type: "warning", text: selectedTemplateLockMessage });
        return;
      }
      if (customCanvasInvalid) {
        setMessage({ type: "warning", text: `Custom canvas must be between ${customCanvasMin} and ${customCanvasMax}px per side before export.` });
        return;
      }
      if (!canUseFeature({ featureKey: "export_png", used: usage?.pngExportsUsed || 0, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("export_png") });
        return;
      }

      await exportDesignNodeAsPng({
        node: canvasRef.current,
        projectSlug: project.publicSlug || project.projectName,
        designTitle: title
      });
      if (designId) {
        await incrementLaunchDesignExportCount(project.id, designId);
      }
      if (user) {
        await incrementUsage(user.uid, "pngExportsUsed").catch(() => undefined);
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "launch-studio",
          templateKey: values.templateKey,
          action: "exported",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      setMessage({
        type: "success",
        text: designId ? "PNG exported and export count updated." : "PNG exported. Save the design to track export count."
      });
    } catch (error) {
      const details = error instanceof Error ? error.message : "";
      const exportMessage = details.toLowerCase().includes("image") ||
        details.toLowerCase().includes("canvas") ||
        details.toLowerCase().includes("taint") ||
        details.toLowerCase().includes("cors") ||
        details.toLowerCase().includes("fetch")
        ? "Some external images may block export. Try using an image URL that allows browser export or remove the image."
        : mapFirebaseError(error);
      setMessage({
        type: "error",
        text: exportMessage
      });
    } finally {
      setExporting(false);
    }
  }

  async function handleExportSaved(design: LaunchDesign) {
    const nextValues = designToFormValues(design);
    setValues(nextValues);
    setSavedBase(nextValues);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        void handleExport(design.id, design.title);
      });
    });
  }

  async function handleDuplicate(design: LaunchDesign) {
    setBusy(true);
    setMessage(null);
    try {
      const duplicateTemplateMetadata =
        getTemplateMetadata(design.templateKey, "launch-studio") || legacyTemplateMetadata(design.templateKey, "launch-studio");
      if (!canUseTemplate(duplicateTemplateMetadata, profile)) {
        setMessage({ type: "warning", text: getLockedTemplateMessage(duplicateTemplateMetadata) });
        return;
      }
      if (!canUseFeature({ featureKey: "save_launch_design", used: activeDesigns.length, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("save_launch_design") });
        return;
      }

      await duplicateLaunchDesign(project.id, project.ownerId, design);
      if (user) {
        await incrementUsage(user.uid, "designsCreated").catch(() => undefined);
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "launch-studio",
          templateKey: design.templateKey,
          action: "saved",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      setMessage({ type: "success", text: "Launch design duplicated." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive(design: LaunchDesign) {
    const confirmed = window.confirm(`Archive "${design.title}"?`);
    if (!confirmed) return;

    setBusy(true);
    setMessage(null);
    try {
      await archiveLaunchDesign(project.id, design.id);
      if (values.designId === design.id) {
        setValues(initialDesign);
        setSavedBase(initialDesign);
      }
      setMessage({ type: "success", text: "Launch design archived." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyLinkedCaption() {
    const caption = activeCaptions.find((item) => item.id === values.linkedCaptionId);
    if (!caption) {
      setMessage({ type: "warning", text: "Select a saved caption before copying linked caption content." });
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      await copyToClipboard(caption.content);
      await incrementCaptionCopyCount(project.id, caption.id);
      setMessage({ type: "success", text: "Linked caption copied and copy count updated." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Launch Studio`}
        title={project.projectName}
        description="Create, save, duplicate, and export template-based launch graphics from project, Brand Vault, and Caption Studio data."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to overview
        </Link>
        <Badge variant={brandProfile ? "gold" : "soft"}>{brandProfile ? "Brand powered" : "Project defaults"}</Badge>
        <Badge variant="soft">{activeDesigns.length} saved designs</Badge>
        <Badge variant="outline">{totalExports} exports</Badge>
        {values.linkedCaptionId ? <Badge variant="gold">Caption linked</Badge> : null}
      </div>

      {message ? <Alert variant={message.type}>{message.text}</Alert> : null}
      {message?.type === "warning" && message.text.includes("Upgrade") ? <UpgradePrompt message={message.text} /> : null}
      {selectedTemplateLocked ? <Alert variant="warning">{selectedTemplateLockMessage}</Alert> : null}
      {customCanvasLarge && !customCanvasInvalid ? (
        <Alert variant="warning">
          Large custom canvas selected. The preview is valid, but browser PNG export can fail on very large dimensions or external images.
        </Alert>
      ) : null}
      {requestedCaptionId && values.linkedCaptionId ? (
        <Alert variant="success">
          Caption loaded into Launch Studio. Edit the design, save it, then export PNG when the visual is ready.
        </Alert>
      ) : null}
      {brandError ? <Alert variant="warning">{brandError}</Alert> : null}
      {captionsError ? <Alert variant="error">{captionsError}</Alert> : null}
      {designsError ? <Alert variant="error">{designsError}</Alert> : null}

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <div className="grid gap-6">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Format</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Choose a launch canvas size, or use Custom for your own aspect ratio.</p>
            </div>
            <FormatSelector
              value={values.format}
              customWidth={values.customWidth}
              customHeight={values.customHeight}
              onChange={(format) => updateValues({ ...values, format })}
              onCustomDimensionsChange={(customWidth, customHeight) => updateValues({ ...values, format: "Custom", customWidth, customHeight })}
            />
            <div>
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Template</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Templates adapt to the selected format while keeping the LaunchForge theme.</p>
            </div>
            <TemplateSelector value={values.templateKey} format={values.format} onChange={applyTemplate} profile={profile} />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex flex-col gap-3 p-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold-deep)]">Canvas preview</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Full canvas preview · {activeCanvasPreset.width} x {activeCanvasPreset.height}px. Only this area is exported.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => setValues(savedBase)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset edits
              </Button>
              <Button type="button" onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? "Saving..." : values.designId ? "Save update" : "Save design"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => handleExport()} disabled={exporting}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {exporting ? "Exporting..." : "Export PNG"}
              </Button>
            </div>
          </div>
          <div className="mt-4 rounded-[1.5rem] border border-[var(--border)] bg-[rgba(255,248,236,0.72)] p-3 sm:p-5">
            <DesignCanvas ref={canvasRef} values={values} className="mx-auto max-h-[75vh] max-w-full" />
          </div>
          <div className="mt-4 grid gap-2 rounded-[1.25rem] border border-[var(--border)] bg-white/48 p-4 text-sm leading-6 text-[var(--muted)]">
            <p className="font-semibold text-[var(--foreground)]">Export diagnostics</p>
            <p>Capture target: design canvas only, not dashboard chrome.</p>
            <p>Format: {values.format} ({activeCanvasPreset.width} x {activeCanvasPreset.height}). PNG uses 2x pixel ratio for sharper downloads.</p>
            <p>{externalAssetCount ? `${externalAssetCount} external image URL${externalAssetCount === 1 ? "" : "s"} detected. Export can fail if a host blocks browser canvas capture.` : "No external image URLs detected in this design."}</p>
            {contrastWarning ? <p className="text-[#7a5620]">{contrastWarning}</p> : null}
          </div>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <StudioForm values={values} captions={activeCaptions} onChange={updateValues} />
        </Card>
        <div className="grid gap-5">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Brand and captions helper</h2>
            </div>
            {brandProfile ? (
              <div className="mt-5 grid gap-3 text-sm">
                <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                  <span className="font-semibold text-[var(--foreground)]">Brand:</span> {brandProfile.visualStyle} · {brandProfile.brandTone}
                </p>
                <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                  <span className="font-semibold text-[var(--foreground)]">Palette:</span> {brandProfile.primaryColor}, {brandProfile.accentColor}
                </p>
                <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                  <span className="font-semibold text-[var(--foreground)]">Assets:</span> {brandProfile.screenshots.length} saved URLs
                </p>
              </div>
            ) : (
              <Alert variant="warning" className="mt-5">
                Set up Brand Vault to prefill logo, colors, CTA, and visual style.
              </Alert>
            )}
            {activeCaptions.length ? (
              <Alert variant="info" className="mt-4">
                {activeCaptions.length} saved captions are available for poster body copy and linked caption actions.
              </Alert>
            ) : (
              <Alert variant="warning" className="mt-4">
                Create a caption first to reuse launch copy in your designs.
              </Alert>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/dashboard/projects/${project.id}/brand-vault`} className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82">
                <Palette className="h-4 w-4" aria-hidden="true" />
                Open Brand Vault
              </Link>
              <Link href={`/dashboard/projects/${project.id}/captions`} className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Open Captions
              </Link>
              <Button type="button" variant="secondary" onClick={handleCopyLinkedCaption} disabled={busy}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy linked caption
              </Button>
            </div>
          </Card>
          <SavedDesignsList
            designs={designs}
            busy={busy || exporting}
            onEdit={(design) => {
              const nextValues = designToFormValues(design);
              setValues(nextValues);
              setSavedBase(nextValues);
              setMessage({ type: "info", text: `Editing ${design.title}.` });
            }}
            onDuplicate={handleDuplicate}
            onArchive={handleArchive}
            onExport={handleExportSaved}
          />
        </div>
      </section>
    </div>
  );
}

export function ProjectLaunchStudioClient({ projectId }: { projectId: string }) {
  const { project, loading: projectLoading, error: projectError } = useProject(projectId);
  const { profile: brandProfile, loading: brandLoading, error: brandError } = useBrandVault(project);
  const { captions, loading: captionsLoading, error: captionsError } = useProjectCaptions(project);
  const { designs, loading: designsLoading, error: designsError } = useProjectLaunchDesigns(project);

  if (projectLoading) {
    return <LoadingState title="Opening Launch Studio" description="Loading this project's creative workspace." />;
  }

  if (projectError) {
    return <Alert variant="error">{projectError}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={Palette}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  if (brandLoading || captionsLoading || designsLoading) {
    return <LoadingState title="Loading Launch Studio" description="Preparing project, Brand Vault, captions, and saved designs." />;
  }

  return (
      <LaunchStudioWorkspace
      key={`${project.id}-${brandProfile?.updatedAt?.toMillis() || "default"}-${captions[0]?.updatedAt?.toMillis() || "captions"}`}
      project={project}
      brandProfile={brandProfile}
      brandError={brandError}
      captionsError={captionsError}
      designsError={designsError}
      captions={captions}
      designs={designs}
    />
  );
}
