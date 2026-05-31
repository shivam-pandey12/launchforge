"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MessageSquare, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addReviewComment, getClientReview, submitReviewDecision } from "@/lib/collaboration/review-client";
import type { ReviewSnapshotItem } from "@/lib/collaboration/types";

type PublicReviewData = {
  review: {
    id: string;
    title: string;
    description: string;
    accessLevel: "view_only" | "comment" | "approve";
    items: ReviewSnapshotItem[];
  };
  comments: Array<Record<string, unknown>>;
  approvals: Array<Record<string, unknown>>;
};

export function PublicReviewClient({ token }: { token: string }) {
  const [data, setData] = useState<PublicReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [decisionNote, setDecisionNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    getClientReview(token)
      .then((next) => {
        if (!cancelled) setData(next as PublicReviewData);
      })
      .catch((error) => {
        if (!cancelled) setMessage(error instanceof Error ? error.message : "Review link is unavailable.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function comment(item: ReviewSnapshotItem) {
    setMessage("");
    try {
      await addReviewComment(token, { targetType: item.type, targetId: item.id, targetTitle: item.title, body, authorName: name, authorEmail: email });
      setBody("");
      setMessage("Comment saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Comment failed.");
    }
  }

  async function decide(item: ReviewSnapshotItem, status: "approved" | "changes_requested" | "rejected") {
    setMessage("");
    try {
      await submitReviewDecision(token, { targetType: item.type, targetId: item.id, targetTitle: item.title, status, decisionNote, reviewerName: name, reviewerEmail: email });
      setDecisionNote("");
      setMessage("Decision saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Decision failed.");
    }
  }

  if (loading) return <main className="min-h-screen bg-[var(--background)] p-6"><Card className="mx-auto max-w-4xl p-8">Opening review...</Card></main>;
  if (!data) return <main className="min-h-screen bg-[var(--background)] p-6"><Card className="mx-auto max-w-4xl p-8"><h1 className="font-display text-4xl font-semibold">Review unavailable</h1><p className="mt-3 text-[var(--muted)]">{message || "This review link is expired, disabled, or invalid."}</p></Card></main>;

  const canComment = data.review.accessLevel === "comment" || data.review.accessLevel === "approve";
  const canApprove = data.review.accessLevel === "approve";

  return (
    <main className="min-h-screen bg-[var(--background)] bg-[linear-gradient(rgba(185,155,85,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(185,155,85,0.08)_1px,transparent_1px)] bg-[size:28px_28px] p-4 sm:p-6">
      <div className="mx-auto grid max-w-6xl gap-6">
        <section className="rounded-[2rem] border border-[rgba(236,215,163,0.22)] bg-[var(--midnight)] p-8 text-[var(--cream)] shadow-[0_30px_90px_rgba(17,16,13,0.2)]">
          <Badge variant="dark">Client Review</Badge>
          <h1 className="mt-5 font-display text-5xl font-semibold text-[var(--cream)]">{data.review.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-[rgba(255,248,236,0.72)]">{data.review.description || "Review selected launch assets and leave a clear decision."}</p>
          <div className="mt-5 flex flex-wrap gap-2"><Badge variant="gold">{data.review.accessLevel}</Badge><Badge variant="dark">{data.review.items.length} items</Badge></div>
        </section>
        {message ? <Card className="p-4 text-sm text-[var(--muted)]">{message}</Card> : null}
        <Card className="p-6">
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Reviewer details</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div><Label>Your name</Label><Input value={name} onChange={(event) => setName(event.target.value)} /></div>
            <div><Label>Your email</Label><Input value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          </div>
        </Card>
        {data.review.items.map((item) => (
          <Card key={`${item.type}-${item.id}`} className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="soft">{item.type}</Badge>
              {Object.entries(item.metadata || {}).slice(0, 3).map(([key, value]) => <Badge key={key} variant="outline">{key}: {String(value)}</Badge>)}
            </div>
            <h2 className="mt-4 font-display text-4xl font-semibold text-[var(--foreground)]">{item.title}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{item.summary}</p>
            <div className="mt-5 whitespace-pre-wrap rounded-2xl border border-[var(--border)] bg-white/55 p-5 text-sm leading-7 text-[var(--foreground)]">{item.content || "No preview content available."}</div>
            {canComment ? (
              <div className="mt-5 grid gap-3">
                <Label>Comment</Label>
                <Textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Add a focused review note" />
                <Button onClick={() => comment(item)} disabled={!body || !name || !email}><MessageSquare className="h-4 w-4" aria-hidden="true" />Add comment</Button>
              </div>
            ) : null}
            {canApprove && item.type !== "report" ? (
              <div className="mt-5 grid gap-3">
                <Label>Decision note</Label>
                <Textarea value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} placeholder="Optional approval or change note" />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => decide(item, "approved")} disabled={!name || !email}><CheckCircle2 className="h-4 w-4" aria-hidden="true" />Approve</Button>
                  <Button variant="secondary" onClick={() => decide(item, "changes_requested")} disabled={!name || !email}><ShieldCheck className="h-4 w-4" aria-hidden="true" />Request changes</Button>
                  <Button variant="ghost" onClick={() => decide(item, "rejected")} disabled={!name || !email}>Reject</Button>
                </div>
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </main>
  );
}
