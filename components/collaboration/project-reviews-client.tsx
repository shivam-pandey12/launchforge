"use client";

import { useMemo, useState } from "react";
import { Copy, Link2, MessageSquarePlus, ShieldCheck } from "lucide-react";
import { ApprovalActions } from "@/components/collaboration/approval-actions";
import { ApprovalBadge } from "@/components/collaboration/approval-badge";
import { CommentPanel } from "@/components/collaboration/comment-panel";
import { ActivityFeed } from "@/components/collaboration/activity-feed";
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
import { useProjectCaptions } from "@/hooks/use-project-captions";
import { useProjectCollaboration } from "@/hooks/use-project-collaboration";
import { useProjectDispatch } from "@/hooks/use-project-dispatch";
import { useProjectLaunchDesigns } from "@/hooks/use-launch-designs";
import { useProject } from "@/hooks/use-projects";
import { addDashboardComment, createReviewLink, disableReviewLink, requestApproval, resolveDashboardComment } from "@/lib/collaboration/api";
import type { ReviewAccessLevel, ReviewItemRef } from "@/lib/collaboration/types";
import { canUseFeature, getUpgradeMessage } from "@/lib/billing/plans";
import { formatFirestoreDate } from "@/lib/date";

export function ProjectReviewsClient({ projectId }: { projectId: string }) {
  const { user, profile } = useAuth();
  const { project, loading, error } = useProject(projectId);
  const { captions } = useProjectCaptions(project);
  const { designs } = useProjectLaunchDesigns(project);
  const { posts } = useProjectDispatch(project);
  const { comments, approvals, reviews, activity, summary } = useProjectCollaboration(project);
  const [title, setTitle] = useState("Client launch review");
  const [description, setDescription] = useState("");
  const [accessLevel, setAccessLevel] = useState<ReviewAccessLevel>("comment");
  const [expiresAt, setExpiresAt] = useState("");
  const [selected, setSelected] = useState<Record<string, ReviewItemRef>>({});
  const [reviewLink, setReviewLink] = useState("");
  const [approvalEmail, setApprovalEmail] = useState("");
  const [commentTargetKey, setCommentTargetKey] = useState("");
  const [internalComment, setInternalComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const availableItems = useMemo<ReviewItemRef[]>(() => {
    const captionItems = captions.filter((caption) => caption.status !== "Archived").map((caption) => ({ type: "caption" as const, id: caption.id, title: caption.title }));
    const designItems = designs.filter((design) => design.status !== "Archived").map((design) => ({ type: "launchDesign" as const, id: design.id, title: design.title }));
    const dispatchItems = posts.filter((post) => post.status !== "Archived").map((post) => ({ type: "dispatchPost" as const, id: post.id, title: post.title }));
    const reportItem = project ? [{ type: "report" as const, id: `report-${project.id}`, title: `${project.projectName} readiness report` }] : [];
    return [...captionItems, ...designItems, ...dispatchItems, ...reportItem];
  }, [captions, designs, posts, project]);

  const selectedItems = Object.values(selected);
  const commentTarget = availableItems.find((item) => `${item.type}:${item.id}` === commentTargetKey) || availableItems[0] || null;
  const activeReviewCount = reviews.filter((review) => review.status === "active").length;
  const reviewLimitReached = !canUseFeature({ featureKey: "create_review_link", used: activeReviewCount, profile });

  if (loading) return <LoadingState title="Opening reviews" description="Loading review links, comments, and approvals." />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!project) return <EmptyState icon={Link2} title="Project not found" description="This project is unavailable." />;

  function toggle(item: ReviewItemRef, checked: boolean) {
    setSelected((current) => {
      const next = { ...current };
      const key = `${item.type}:${item.id}`;
      if (checked) next[key] = item;
      else delete next[key];
      return next;
    });
  }

  async function createLink() {
    if (!project) return;
    setBusy(true);
    setMessage("");
    setReviewLink("");
    try {
      if (reviewLimitReached) {
        setMessage(getUpgradeMessage("create_review_link"));
        return;
      }
      const result = await createReviewLink(user, { projectId: project.id, title, description, accessLevel, expiresAt, items: selectedItems });
      setReviewLink(result.reviewLink);
      setMessage("Client review link created.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not create review link.");
    } finally {
      setBusy(false);
    }
  }

  async function disable(reviewId: string) {
    setBusy(true);
    setMessage("");
    try {
      await disableReviewLink(user, reviewId);
      setMessage("Review link disabled.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not disable review link.");
    } finally {
      setBusy(false);
    }
  }

  async function requestSelectedApproval(item: ReviewItemRef) {
    if (!project) return;
    setBusy(true);
    setMessage("");
    try {
      if (item.type === "report") {
        setMessage("Reports can be reviewed with comments; approvals are for captions, designs, and Dispatch posts.");
        return;
      }
      await requestApproval(user, { projectId: project.id, targetType: item.type, targetId: item.id, targetTitle: item.title, reviewerEmail: approvalEmail });
      setMessage("Approval requested.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not request approval.");
    } finally {
      setBusy(false);
    }
  }

  async function addInternalComment() {
    if (!project || !commentTarget) return;
    setBusy(true);
    setMessage("");
    try {
      await addDashboardComment(user, {
        projectId: project.id,
        targetType: commentTarget.type,
        targetId: commentTarget.id,
        targetTitle: commentTarget.title,
        body: internalComment
      });
      setInternalComment("");
      setMessage("Dashboard comment saved.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not save dashboard comment.");
    } finally {
      setBusy(false);
    }
  }

  async function resolveComment(commentId: string) {
    setBusy(true);
    setMessage("");
    try {
      await resolveDashboardComment(user, commentId);
      setMessage("Comment resolved.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not resolve comment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Client reviews"
        title={`${project.projectName} reviews`}
        description="Create controlled review links, collect comments, and manage approval decisions without exposing the full dashboard."
        ctaLabel="Back to overview"
        ctaHref={`/dashboard/projects/${project.id}/overview`}
      />
      <section className="grid gap-4 md:grid-cols-3">
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Active links</p><p className="mt-2 font-display text-4xl font-semibold">{activeReviewCount}</p></Card>
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Open comments</p><p className="mt-2 font-display text-4xl font-semibold">{summary.openComments}</p></Card>
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Pending approvals</p><p className="mt-2 font-display text-4xl font-semibold">{summary.pendingApprovals}</p></Card>
      </section>
      {message ? <Alert variant={message.includes("Upgrade") || message.includes("cannot") ? "warning" : "success"}>{message}</Alert> : null}
      {reviewLink ? (
        <Card className="p-5">
          <Label>Review link</Label>
          <div className="mt-3 flex flex-col gap-3 md:flex-row">
            <Input value={reviewLink} readOnly />
            <Button onClick={() => navigator.clipboard?.writeText(reviewLink)}><Copy className="h-4 w-4" aria-hidden="true" />Copy</Button>
          </div>
        </Card>
      ) : null}
      <section className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Link2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Create review link</h2>
          </div>
          {reviewLimitReached ? <Alert variant="warning" className="mt-5">{getUpgradeMessage("create_review_link")}</Alert> : null}
          <div className="mt-5 grid gap-4">
            <div><Label>Title</Label><Input value={title} onChange={(event) => setTitle(event.target.value)} /></div>
            <div><Label>Description</Label><Textarea value={description} onChange={(event) => setDescription(event.target.value)} /></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div><Label>Access</Label><Select value={accessLevel} onChange={(event) => setAccessLevel(event.target.value as ReviewAccessLevel)}><option value="view_only">View only</option><option value="comment">Comment</option><option value="approve">Approve</option></Select></div>
              <div><Label>Expiry date</Label><Input type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} /></div>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <p className="font-semibold text-[var(--foreground)]">Selected items: {selectedItems.length}</p>
              <div className="mt-4 grid gap-2">
                {availableItems.map((item) => {
                  const key = `${item.type}:${item.id}`;
                  return (
                    <label key={key} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white/55 p-3">
                      <Checkbox checked={Boolean(selected[key])} onChange={(event) => toggle(item, event.target.checked)} />
                      <span className="text-sm font-semibold text-[var(--foreground)]">{item.title}</span>
                      <Badge variant="outline">{item.type}</Badge>
                    </label>
                  );
                })}
              </div>
            </div>
            <Button onClick={createLink} disabled={busy || selectedItems.length === 0 || reviewLimitReached}>Create review link</Button>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Request approval</h2>
          </div>
          <div className="mt-5 grid gap-4">
            <div><Label>Reviewer email</Label><Input value={approvalEmail} onChange={(event) => setApprovalEmail(event.target.value)} placeholder="reviewer@example.com" /></div>
            <div className="grid gap-3">
              {availableItems.filter((item) => item.type !== "report").slice(0, 8).map((item) => (
                <div key={`${item.type}-${item.id}`} className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white/45 p-4 md:flex-row md:items-center md:justify-between">
                  <div><p className="font-semibold text-[var(--foreground)]">{item.title}</p><p className="text-xs text-[var(--muted)]">{item.type}</p></div>
                  <Button size="sm" variant="secondary" onClick={() => requestSelectedApproval(item)} disabled={busy || !approvalEmail}>Request</Button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <MessageSquarePlus className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Add dashboard comment</h2>
        </div>
        <div className="mt-5 grid gap-4">
          <div>
            <Label>Target</Label>
            <Select value={commentTarget ? `${commentTarget.type}:${commentTarget.id}` : ""} onChange={(event) => setCommentTargetKey(event.target.value)}>
              {availableItems.map((item) => (
                <option key={`${item.type}:${item.id}`} value={`${item.type}:${item.id}`}>
                  {item.title} ({item.type})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Comment</Label>
            <Textarea value={internalComment} onChange={(event) => setInternalComment(event.target.value)} placeholder="Leave an internal review note for the team." />
          </div>
          <Button onClick={addInternalComment} disabled={busy || !internalComment || !commentTarget}>Save comment</Button>
        </div>
      </Card>
      <Card className="p-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Review links</h2>
        <div className="mt-5 grid gap-3">
          {reviews.length === 0 ? <p className="text-sm text-[var(--muted)]">No review links yet.</p> : reviews.map((review) => (
            <div key={review.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div><p className="font-semibold text-[var(--foreground)]">{review.title}</p><p className="text-sm text-[var(--muted)]">{review.allowedItemIds.length} items · expires {formatFirestoreDate(review.expiresAt, "later")}</p></div>
                <div className="flex flex-wrap gap-2"><Badge variant={review.status === "active" ? "gold" : "outline"}>{review.status}</Badge><Badge variant="soft">{review.accessLevel}</Badge><Button size="sm" variant="ghost" onClick={() => disable(review.id)} disabled={busy}>Disable</Button></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Approvals</h2>
        <div className="mt-5 grid gap-3">
          {approvals.length === 0 ? <p className="text-sm text-[var(--muted)]">No approvals yet.</p> : approvals.map((approval) => (
            <div key={approval.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-wrap items-center gap-2"><ApprovalBadge status={approval.status} /><Badge variant="outline">{approval.targetType}</Badge></div>
              <p className="mt-3 font-semibold text-[var(--foreground)]">{approval.targetTitle}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{approval.reviewerEmail || "No reviewer email"}</p>
              {approval.status === "pending" ? <ApprovalActions approval={approval} /> : null}
            </div>
          ))}
        </div>
      </Card>
      <CommentPanel comments={comments} onResolve={resolveComment} />
      <ActivityFeed items={activity} />
    </div>
  );
}
