"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Copy,
  ExternalLink,
  FileEdit,
  Globe2,
  RadioTower,
  RefreshCw,
  Save,
  Send,
  Sparkles
} from "lucide-react";
import { CopyPublicLinkButton } from "@/components/dispatch/copy-public-link-button";
import { DispatchStyleSelector } from "@/components/dispatch/dispatch-style-selector";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { DispatchStatusBadge } from "@/components/dispatch/dispatch-status-badge";
import { UpdateTypeBadge } from "@/components/dispatch/update-type-badge";
import { PublicStatsCard } from "@/components/public-launch/public-stats-card";
import { SeoStatusCard } from "@/components/public-launch/seo-status-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { useBrandVault } from "@/hooks/use-brand-vault";
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProjectDispatch } from "@/hooks/use-project-dispatch";
import { useProjectCollaboration } from "@/hooks/use-project-collaboration";
import { useProjectLaunchDesigns } from "@/hooks/use-launch-designs";
import { useProject, useUserProjects } from "@/hooks/use-projects";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { canUseFeature, getEffectivePlan, getUpgradeMessage } from "@/lib/billing/plans";
import { createDefaultDispatchPost, createDefaultPublicSettings } from "@/lib/dispatch/defaults";
import {
  archiveDispatchPost,
  duplicateDispatchPost,
  publishDispatchPost,
  repairPublicDispatch,
  saveDispatchPost,
  savePublicSettings,
  unpublishDispatchPost
} from "@/lib/dispatch/api";
import {
  dispatchPostToForm,
} from "@/lib/dispatch/firestore";
import { generateDispatchSlug, normalizeSlugInput } from "@/lib/dispatch/slugs";
import { defaultDispatchStyleKey, isDispatchStyleKey } from "@/lib/dispatch/styles";
import { publicPath, publicPostPath } from "@/lib/dispatch/utils";
import {
  dispatchStatuses,
  dispatchUpdateTypes,
  type DispatchPost,
  type DispatchPostFormValues,
  type DispatchStatus,
  type DispatchUpdateType,
  type PublicSettingsFormValues
} from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { formatFirestoreDate } from "@/lib/date";
import { canUseTemplate, getLockedTemplateMessage } from "@/lib/templates/access";
import { getTemplateMetadata, legacyTemplateMetadata } from "@/lib/templates/registry";
import { logTemplateUsage } from "@/lib/templates/usage";
import type { LaunchProject } from "@/types/project";

function tagsToText(tags: string[]) {
  return tags.join(", ");
}

function textToTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim().replace(/^#/, ""))
    .filter(Boolean)
    .slice(0, 12);
}

function ToggleRow({
  id,
  label,
  checked,
  onChange
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white/45 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
      {label}
      <Checkbox id={id} checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function DispatchWorkspace({ project }: { project: LaunchProject }) {
  const { user, profile } = useAuth();
  const searchParams = useSearchParams();
  const requestedStyle = searchParams.get("style");
  const requestedCaptionId = searchParams.get("captionId") || "";
  const { projects } = useUserProjects();
  const { summaries: dispatchSummaries } = useDispatchSummaries(projects);
  const { profile: brandProfile, loading: brandLoading, error: brandError } = useBrandVault(project);
  const { captions, loading: captionsLoading, error: captionsError } = useProjectCaptions(project);
  const { designs, loading: designsLoading, error: designsError } = useProjectLaunchDesigns(project);
  const { posts, publishedPosts, draftPosts, archivedPosts, latestPost, loading: postsLoading, error: postsError } = useProjectDispatch(project);
  const { summary: collaborationSummary } = useProjectCollaboration(project);
  const { settings, loading: settingsLoading, error: settingsError } = usePublicSettings(project);
  const initialSettings = useMemo(
    () => {
      const base = settings || createDefaultPublicSettings(project, brandProfile);
      return {
        ...base,
        dispatchStyleKey: isDispatchStyleKey(requestedStyle) ? requestedStyle : base.dispatchStyleKey || defaultDispatchStyleKey
      };
    },
    [brandProfile, project, requestedStyle, settings]
  );
  const activeCaptions = useMemo(() => captions.filter((caption) => caption.status !== "Archived"), [captions]);
  const initialPost = useMemo(() => {
    const base = createDefaultDispatchPost(project);
    const requestedCaption = activeCaptions.find((caption) => caption.id === requestedCaptionId);
    if (!requestedCaption) return base;

    return {
      ...base,
      title: requestedCaption.title || base.title,
      summary: requestedCaption.content.split("\n").find(Boolean)?.slice(0, 260) || base.summary,
      content: requestedCaption.content,
      linkedCaptionId: requestedCaption.id,
      tags: requestedCaption.hashtags.slice(0, 12)
    };
  }, [activeCaptions, project, requestedCaptionId]);
  const [settingsValues, setSettingsValues] = useState<PublicSettingsFormValues>(initialSettings);
  const [postValues, setPostValues] = useState<DispatchPostFormValues>(initialPost);
  const [postFilter, setPostFilter] = useState<DispatchStatus | "Active">("Active");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error" | "info" | "warning"; text: string } | null>(null);

  const activeDesigns = designs.filter((design) => design.status !== "Archived");
  const visiblePosts = posts.filter((post) => (postFilter === "Active" ? post.status !== "Archived" : post.status === postFilter));
  const publicPageCount = projects.filter((item) => dispatchSummaries[item.id]?.settings?.isPublic).length;
  const publicPage = dispatchSummaries[project.id]?.publicPage || null;
  const syncStatus =
    settingsValues.isPublic
      ? publicPage?.publicSlug === settingsValues.publicSlug
        ? "Synced"
        : "Needs repair"
      : "Private";
  const styleMetadata =
    getTemplateMetadata(settingsValues.dispatchStyleKey || defaultDispatchStyleKey, "dispatch-page") ||
    legacyTemplateMetadata(settingsValues.dispatchStyleKey || defaultDispatchStyleKey, "dispatch-page");
  const styleLocked = !canUseTemplate(styleMetadata, profile);
  const styleLockMessage = styleLocked ? getLockedTemplateMessage(styleMetadata) : "";

  function updateSettings(nextValues: PublicSettingsFormValues) {
    setSettingsValues(nextValues);
    setMessage(null);
  }

  function updateDispatchStyle(styleKey: PublicSettingsFormValues["dispatchStyleKey"]) {
    updateSettings({ ...settingsValues, dispatchStyleKey: styleKey });
    if (user) {
      void logTemplateUsage({
        userId: user.uid,
        projectId: project.id,
        module: "dispatch-page",
        templateKey: styleKey,
        action: "selected",
        planAtUse: getEffectivePlan(profile)
      }).catch(() => undefined);
    }
  }

  function updatePost(nextValues: DispatchPostFormValues) {
    setPostValues(nextValues);
    setMessage(null);
  }

  async function handleSaveSettings() {
    setBusy(true);
    setMessage(null);
    try {
      if (styleLocked) {
        setMessage({ type: "warning", text: styleLockMessage });
        return;
      }
      if (settingsValues.isPublic && !settings?.isPublic && !canUseFeature({ featureKey: "enable_public_page", used: publicPageCount, profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("enable_public_page") });
        return;
      }
      if (!settingsValues.showBranding && !canUseFeature({ featureKey: "remove_branding", profile })) {
        setMessage({ type: "warning", text: getUpgradeMessage("remove_branding") });
        return;
      }

      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before saving Dispatch settings." });
        return;
      }
      const result = await savePublicSettings(user, project.id, settingsValues);
      if (user) {
        await logTemplateUsage({
          userId: user.uid,
          projectId: project.id,
          module: "dispatch-page",
          templateKey: settingsValues.dispatchStyleKey,
          action: settingsValues.isPublic ? "published" : "saved",
          planAtUse: getEffectivePlan(profile)
        }).catch(() => undefined);
      }
      setMessage({
        type: "success",
        text: settingsValues.isPublic
          ? `Public page settings saved and mirror synced.${result.repairedCounts ? ` ${result.repairedCounts.postsSynced} posts synced.` : ""}`
          : "Public settings saved. Page is private."
      });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePost(status: DispatchStatus = postValues.status) {
    setBusy(true);
    setMessage(null);
    try {
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before saving this Dispatch post." });
        return null;
      }
      const result = await saveDispatchPost(user, project.id, { ...postValues, status });
      const postId = result.postId || postValues.postId;
      setPostValues({ ...postValues, postId, slug: result.slug || postValues.slug, status });
      setMessage({ type: "success", text: status === "Draft" ? "Draft saved." : "Dispatch post saved." });
      return postId;
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishCurrent() {
    setBusy(true);
    setMessage(null);
    try {
      if (styleLocked) {
        setMessage({ type: "warning", text: styleLockMessage });
        return;
      }
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before publishing." });
        return;
      }
      const result = await publishDispatchPost(user, project.id, { post: { ...postValues, status: "Published" } });
      const postId = result.postId || postValues.postId;
      setPostValues({ ...postValues, postId, slug: result.slug || postValues.slug, status: "Published" });
      setMessage({
        type: "success",
        text: settingsValues.isPublic ? "Post published and public mirror synced." : "Post published privately. Enable the public page to show it."
      });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishPost(post: DispatchPost) {
    setBusy(true);
    setMessage(null);
    try {
      if (styleLocked) {
        setMessage({ type: "warning", text: styleLockMessage });
        return;
      }
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before publishing." });
        return;
      }
      await publishDispatchPost(user, project.id, { postId: post.id });
      setMessage({ type: "success", text: settingsValues.isPublic ? "Post published publicly." : "Post marked published. Public page is still private." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleUnpublish(post: DispatchPost) {
    setBusy(true);
    setMessage(null);
    try {
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before unpublishing." });
        return;
      }
      await unpublishDispatchPost(user, project.id, post.id);
      setMessage({ type: "success", text: "Post unpublished and removed from the public mirror." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleArchive(post: DispatchPost) {
    if (!window.confirm(`Archive "${post.title}"?`)) return;
    setBusy(true);
    setMessage(null);
    try {
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before archiving." });
        return;
      }
      await archiveDispatchPost(user, project.id, post.id);
      setMessage({ type: "success", text: "Dispatch post archived." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleDuplicate(post: DispatchPost) {
    setBusy(true);
    setMessage(null);
    try {
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before duplicating." });
        return;
      }
      await duplicateDispatchPost(user, project.id, post.id);
      setMessage({ type: "success", text: "Dispatch post duplicated as a draft." });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  async function handleRepairPublicSync() {
    setBusy(true);
    setMessage(null);
    try {
      if (!user) {
        setMessage({ type: "error", text: "Please refresh your session before repairing the public page." });
        return;
      }
      const result = await repairPublicDispatch(user, project.id);
      const counts = result.repairedCounts;
      setMessage({
        type: "success",
        text: counts
          ? `Public page sync repaired. ${counts.postsSynced} posts synced, ${counts.postsRemoved} stale mirrors removed.`
          : "Public page sync repaired."
      });
    } catch (error) {
      setMessage({ type: "error", text: mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  function applyCaption() {
    const caption = activeCaptions.find((item) => item.id === postValues.linkedCaptionId);
    if (!caption) {
      setMessage({ type: "warning", text: "Select a saved caption before applying caption copy." });
      return;
    }

    updatePost({
      ...postValues,
      summary: caption.content.split("\n").find(Boolean)?.slice(0, 260) || postValues.summary,
      content: caption.content
    });
  }

  if (brandLoading || captionsLoading || designsLoading || postsLoading || settingsLoading) {
    return <LoadingState title="Loading Dispatch" description="Preparing public settings, saved captions, designs, and Dispatch posts." />;
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={`${project.projectType} · Dispatch`}
        title={project.projectName}
        description="Publish clean public launch pages and update timelines from owner-controlled project data."
      />

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/dashboard/projects/${project.id}/overview`}
          className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to overview
        </Link>
        <Badge variant={settingsValues.isPublic ? "gold" : "outline"}>
          {settingsValues.isPublic ? "Public page enabled" : "Private"}
        </Badge>
        <Badge variant={syncStatus === "Synced" ? "soft" : syncStatus === "Needs repair" ? "gold" : "outline"}>
          Public sync: {syncStatus}
        </Badge>
        <Badge variant="soft">{publishedPosts.length} published</Badge>
        <Badge variant="outline">{draftPosts.length} drafts</Badge>
        {settingsValues.isPublic ? (
          <Button type="button" variant="secondary" size="sm" onClick={handleRepairPublicSync} disabled={busy}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Repair public sync
          </Button>
        ) : null}
        {settingsValues.isPublic ? (
          <Link
            href={publicPath(settingsValues.publicSlug)}
            target="_blank"
            className="premium-focus inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/58 px-4 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Open public page
          </Link>
        ) : null}
      </div>

      {message ? <Alert variant={message.type}>{message.text}</Alert> : null}
      {(project.requiresApprovalBeforePublish || collaborationSummary.pendingApprovals > 0) ? (
        <Alert variant="warning">
          Approval review is recommended before publishing. LaunchForge will not block publishing in Phase 16, but this project has {collaborationSummary.pendingApprovals} pending approval checks.
        </Alert>
      ) : null}
      {message?.type === "warning" && message.text.includes("Upgrade") ? <UpgradePrompt message={message.text} /> : null}
      {brandError ? <Alert variant="warning">{brandError}</Alert> : null}
      {captionsError ? <Alert variant="error">{captionsError}</Alert> : null}
      {designsError ? <Alert variant="error">{designsError}</Alert> : null}
      {postsError ? <Alert variant="error">{postsError}</Alert> : null}
      {settingsError ? <Alert variant="error">{settingsError}</Alert> : null}
      {requestedCaptionId && postValues.linkedCaptionId ? (
        <Alert variant="success">
          Caption loaded into the Dispatch post editor. Review the title, summary, and content, then save a draft or publish.
        </Alert>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Globe2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Public page settings</h2>
          </div>
          <div className="mt-6 grid gap-4">
            <ToggleRow
              id="isPublic"
              label="Enable public Dispatch page"
              checked={settingsValues.isPublic}
              onChange={(checked) => updateSettings({ ...settingsValues, isPublic: checked })}
            />
            <div>
              <Label htmlFor="publicSlug">Public slug</Label>
              <Input
                id="publicSlug"
                value={settingsValues.publicSlug}
                onChange={(event) => updateSettings({ ...settingsValues, publicSlug: normalizeSlugInput(event.target.value) })}
              />
              <p className="mt-2 text-xs text-[var(--muted)]">Public route: /launch/{settingsValues.publicSlug || "your-slug"}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="publicTitle">Public title</Label>
                <Input id="publicTitle" value={settingsValues.publicTitle} onChange={(event) => updateSettings({ ...settingsValues, publicTitle: event.target.value })} />
              </div>
              <div>
                <Label htmlFor="publicCta">CTA label</Label>
                <Input id="publicCta" value={settingsValues.publicCta} onChange={(event) => updateSettings({ ...settingsValues, publicCta: event.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="publicTagline">Public tagline</Label>
              <Input id="publicTagline" value={settingsValues.publicTagline} onChange={(event) => updateSettings({ ...settingsValues, publicTagline: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="publicDescription">Public description</Label>
              <Textarea id="publicDescription" value={settingsValues.publicDescription} onChange={(event) => updateSettings({ ...settingsValues, publicDescription: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="publicUrl">Project URL</Label>
              <Input id="publicUrl" value={settingsValues.publicUrl} onChange={(event) => updateSettings({ ...settingsValues, publicUrl: event.target.value })} placeholder="https://example.com" />
            </div>
            <div>
              <Label>Dispatch page style</Label>
              <div className="mt-2">
                <DispatchStyleSelector
                  value={settingsValues.dispatchStyleKey || defaultDispatchStyleKey}
                  onChange={updateDispatchStyle}
                  profile={profile}
                />
              </div>
              {styleLocked ? <Alert variant="warning" className="mt-3">{styleLockMessage}</Alert> : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleRow id="showTimeline" label="Show timeline" checked={settingsValues.showTimeline} onChange={(checked) => updateSettings({ ...settingsValues, showTimeline: checked })} />
              <ToggleRow id="showSocialLinks" label="Show social links" checked={settingsValues.showSocialLinks} onChange={(checked) => updateSettings({ ...settingsValues, showSocialLinks: checked })} />
              <ToggleRow id="showLaunchScore" label="Show launch score" checked={settingsValues.showLaunchScore} onChange={(checked) => updateSettings({ ...settingsValues, showLaunchScore: checked })} />
              <ToggleRow
                id="showBranding"
                label="Show LaunchForge badge"
                checked={settingsValues.showBranding}
                onChange={(checked) => {
                  if (!checked && !canUseFeature({ featureKey: "remove_branding", profile })) {
                    setMessage({ type: "warning", text: getUpgradeMessage("remove_branding") });
                    return;
                  }
                  updateSettings({ ...settingsValues, showBranding: checked });
                }}
              />
            </div>
            <div>
              <Label htmlFor="seoTitle">SEO title</Label>
              <Input id="seoTitle" value={settingsValues.seoTitle} onChange={(event) => updateSettings({ ...settingsValues, seoTitle: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="seoDescription">SEO description</Label>
              <Textarea id="seoDescription" value={settingsValues.seoDescription} onChange={(event) => updateSettings({ ...settingsValues, seoDescription: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="ogImageUrl">OG image / cover URL</Label>
              <Input id="ogImageUrl" value={settingsValues.ogImageUrl} onChange={(event) => updateSettings({ ...settingsValues, ogImageUrl: event.target.value })} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={handleSaveSettings} disabled={busy}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save public settings
              </Button>
              {settingsValues.isPublic ? <CopyPublicLinkButton path={publicPath(settingsValues.publicSlug)} /> : null}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <Badge variant="gold">Public page preview</Badge>
          <div className="mt-8 rounded-[1.5rem] border border-[var(--border)] bg-white/48 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--gold-soft)] text-sm font-bold text-[var(--midnight)]">
                {settingsValues.publicTitle.slice(0, 2).toUpperCase() || "LF"}
              </span>
              <Badge variant={settingsValues.isPublic ? "gold" : "outline"}>{settingsValues.isPublic ? "Public" : "Private draft"}</Badge>
            </div>
            <h2 className="mt-7 font-display text-5xl font-semibold leading-tight text-[var(--foreground)]">{settingsValues.publicTitle || project.projectName}</h2>
            <p className="mt-4 text-lg leading-8 text-[var(--muted)]">{settingsValues.publicTagline}</p>
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{settingsValues.publicDescription}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {settingsValues.publicUrl ? (
                <span className="rounded-full bg-[var(--gold-soft)] px-5 py-3 text-sm font-semibold text-[var(--midnight)]">
                  {settingsValues.publicCta || "Visit project"}
                </span>
              ) : null}
              {settingsValues.showLaunchScore ? (
                <span className="rounded-full border border-[var(--border)] bg-white/60 px-5 py-3 text-sm font-semibold text-[var(--foreground)]">
                  {project.launchReadinessScore}% readiness
                </span>
              ) : null}
            </div>
            <div className="mt-8 grid gap-3">
              {(publishedPosts.length ? publishedPosts.slice(0, 3) : [latestPost]).filter(Boolean).map((post) => (
                <div key={post?.id} className="rounded-2xl border border-[var(--border)] bg-white/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gold)]">{post?.updateType || "Timeline"}</p>
                  <p className="mt-2 font-semibold text-[var(--foreground)]">{post?.title || "Your latest published update appears here."}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <SeoStatusCard page={publicPage || settingsValues} publishedPostCount={publishedPosts.length} />
        <PublicStatsCard
          views={publicPage?.viewCount || 0}
          updatesViews={publicPage?.updatesViewCount || 0}
          shares={publicPage?.shareCount || 0}
          ctaClicks={publicPage?.ctaClickCount || 0}
        />
      </section>

      <Card className="p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Public analytics</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {settingsValues.isPublic
                ? `${publicPage?.viewCount || 0} launch views · ${publicPage?.updatesViewCount || 0} timeline views · ${publicPage?.ctaClickCount || 0} CTA clicks`
                : "Enable the public page to collect privacy-safe Dispatch analytics."}
            </p>
          </div>
          <Link
            href={`/dashboard/projects/${project.id}/analytics`}
            className="premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_35px_rgba(155,113,48,0.18)] transition hover:bg-[#e8cd86] hover:text-[#11100d]"
          >
            Open Analytics
          </Link>
        </div>
      </Card>

      <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <FileEdit className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Dispatch post editor</h2>
          </div>
          <div className="mt-6 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="postTitle">Title</Label>
                <Input
                  id="postTitle"
                  value={postValues.title}
                  onChange={(event) =>
                    updatePost({
                      ...postValues,
                      title: event.target.value,
                      slug: postValues.postId ? postValues.slug : normalizeSlugInput(event.target.value)
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="postSlug">Slug</Label>
                <Input id="postSlug" value={postValues.slug} onChange={(event) => updatePost({ ...postValues, slug: normalizeSlugInput(event.target.value) })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="updateType">Update type</Label>
                <Select id="updateType" value={postValues.updateType} onChange={(event) => updatePost({ ...postValues, updateType: event.target.value as DispatchUpdateType })}>
                  {dispatchUpdateTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="postStatus">Status</Label>
                <Select id="postStatus" value={postValues.status} onChange={(event) => updatePost({ ...postValues, status: event.target.value as DispatchStatus })}>
                  {dispatchStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="version">Version</Label>
                <Input id="version" value={postValues.version} onChange={(event) => updatePost({ ...postValues, version: event.target.value })} placeholder="v1.0" />
              </div>
            </div>
            <div>
              <Label htmlFor="summary">Summary</Label>
              <Textarea id="summary" value={postValues.summary} onChange={(event) => updatePost({ ...postValues, summary: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea id="content" className="min-h-64" value={postValues.content} onChange={(event) => updatePost({ ...postValues, content: event.target.value })} />
            </div>
            <div>
              <Label htmlFor="tags">Tags</Label>
              <Input id="tags" value={tagsToText(postValues.tags)} onChange={(event) => updatePost({ ...postValues, tags: textToTags(event.target.value) })} placeholder="launch, beta, changelog" />
            </div>
            <div>
              <Label htmlFor="coverImageUrl">Cover image URL</Label>
              <Input id="coverImageUrl" value={postValues.coverImageUrl} onChange={(event) => updatePost({ ...postValues, coverImageUrl: event.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="linkedCaptionId">Linked caption</Label>
                <Select id="linkedCaptionId" value={postValues.linkedCaptionId} onChange={(event) => updatePost({ ...postValues, linkedCaptionId: event.target.value })}>
                  <option value="">No linked caption</option>
                  {activeCaptions.map((caption) => <option key={caption.id} value={caption.id}>{caption.title}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="linkedDesignId">Linked Launch Studio design</Label>
                <Select id="linkedDesignId" value={postValues.linkedDesignId} onChange={(event) => updatePost({ ...postValues, linkedDesignId: event.target.value })}>
                  <option value="">No linked design</option>
                  {activeDesigns.map((design) => <option key={design.id} value={design.id}>{design.title}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleRow id="featured" label="Featured update" checked={postValues.featured} onChange={(checked) => updatePost({ ...postValues, featured: checked })} />
              <ToggleRow id="pinned" label="Pin to top" checked={postValues.pinned} onChange={(checked) => updatePost({ ...postValues, pinned: checked })} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => handleSavePost("Draft")} disabled={busy}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save draft
              </Button>
              <Button type="button" onClick={handlePublishCurrent} disabled={busy}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Publish
              </Button>
              <Button type="button" variant="secondary" onClick={applyCaption} disabled={busy}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Apply caption
              </Button>
              <Button type="button" variant="ghost" onClick={() => updatePost({ ...initialPost, slug: generateDispatchSlug(initialPost.title) })}>
                New post
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid gap-5">
          <Card className="p-6">
            <Badge variant="soft">Post preview</Badge>
            <div className="mt-5 rounded-[1.4rem] border border-[var(--border)] bg-white/45 p-5">
              <div className="flex flex-wrap gap-2">
                <UpdateTypeBadge type={postValues.updateType} />
                <DispatchStatusBadge status={postValues.status} />
                {postValues.version ? <Badge variant="outline">{postValues.version}</Badge> : null}
              </div>
              <h2 className="mt-5 font-display text-4xl font-semibold text-[var(--foreground)]">{postValues.title || "Untitled update"}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{postValues.summary || "Summary preview appears here."}</p>
              {postValues.coverImageUrl ? (
                <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--cream)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={postValues.coverImageUrl} alt="" className="h-44 w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                </div>
              ) : null}
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--foreground)]">{postValues.content}</p>
              {postValues.tags.length ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {postValues.tags.map((tag) => <Badge key={tag} variant="outline">#{tag}</Badge>)}
                </div>
              ) : null}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Posts</h2>
                <p className="mt-1 text-sm text-[var(--muted)]">{publishedPosts.length} published · {draftPosts.length} drafts · {archivedPosts.length} archived</p>
              </div>
              <Select value={postFilter} onChange={(event) => setPostFilter(event.target.value as DispatchStatus | "Active")} className="sm:max-w-44" aria-label="Filter posts">
                <option value="Active">Active posts</option>
                {dispatchStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </Select>
            </div>
            <div className="mt-5 grid gap-3">
              {visiblePosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-8 text-center">
                  <p className="font-semibold text-[var(--foreground)]">No Dispatch posts yet</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">Create a draft, then publish when the update is ready.</p>
                </div>
              ) : (
                visiblePosts.map((post) => (
                  <div key={post.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <DispatchStatusBadge status={post.status} />
                          <UpdateTypeBadge type={post.updateType} />
                          {post.pinned ? <Badge variant="gold">Pinned</Badge> : null}
                          {post.featured ? <Badge variant="soft">Featured</Badge> : null}
                        </div>
                        <h3 className="mt-3 font-semibold text-[var(--foreground)]">{post.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{post.summary}</p>
                        <p className="mt-2 text-xs text-[var(--muted)]">Updated {formatFirestoreDate(post.updatedAt, "recently")}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 sm:justify-end">
                        <Button type="button" variant="secondary" size="sm" onClick={() => updatePost(dispatchPostToForm(post))}>
                          Edit
                        </Button>
                        {post.status === "Published" ? (
                          <Button type="button" variant="secondary" size="sm" onClick={() => handleUnpublish(post)} disabled={busy}>
                            Unpublish
                          </Button>
                        ) : (
                          <Button type="button" size="sm" onClick={() => handlePublishPost(post)} disabled={busy}>
                            Publish
                          </Button>
                        )}
                        <Button type="button" variant="ghost" size="sm" onClick={() => handleDuplicate(post)} disabled={busy}>
                          Duplicate
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => handleArchive(post)} disabled={busy}>
                          Archive
                        </Button>
                        {settingsValues.isPublic && post.status === "Published" ? (
                          <Link href={publicPostPath(settingsValues.publicSlug, post.slug)} target="_blank" className="premium-focus inline-flex h-9 items-center rounded-full border border-[var(--border)] bg-white/58 px-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/82">
                            Public
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Brand, caption, and design sources</h2>
            </div>
            <div className="mt-5 grid gap-3 text-sm">
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                Brand Vault: {brandProfile ? `${brandProfile.brandTone} tone · ${brandProfile.defaultCta}` : "Set up Brand Vault to prefill public page identity."}
              </p>
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                Captions: {activeCaptions.length} saved captions available for summary/content.
              </p>
              <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                Launch Studio: {activeDesigns.length} saved designs can be linked as references. PNG exports stay local in Phase 8.
              </p>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}

export function ProjectDispatchClient({ projectId }: { projectId: string }) {
  const { project, loading, error } = useProject(projectId);

  if (loading) {
    return <LoadingState title="Opening Dispatch" description="Loading this project's publishing desk." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!project) {
    return (
      <EmptyState
        icon={RadioTower}
        title="Project not found"
        description="This project does not exist, was archived, or is not available to your account."
        ctaLabel="Back to projects"
        ctaHref="/dashboard/projects"
      />
    );
  }

  return <DispatchWorkspace project={project} />;
}
