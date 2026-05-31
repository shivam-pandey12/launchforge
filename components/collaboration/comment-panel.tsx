"use client";

import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { CollaborationComment } from "@/lib/collaboration/types";

export function CommentPanel({
  comments,
  title = "Comments",
  onResolve
}: {
  comments: CollaborationComment[];
  title?: string;
  onResolve?: (commentId: string) => void;
}) {
  const open = comments.filter((comment) => comment.status === "open");
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">{title}</h2>
        </div>
        <Badge variant="soft">{open.length} open</Badge>
      </div>
      <div className="mt-5 grid gap-3">
        {comments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-6 text-sm text-[var(--muted)]">
            No comments yet. Review links and dashboard comments will appear here.
          </div>
        ) : (
          comments.slice(0, 8).map((comment) => (
            <article key={comment.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={comment.source === "client_review" ? "gold" : "soft"}>{comment.source.replace("_", " ")}</Badge>
                <Badge variant={comment.status === "open" ? "outline" : "soft"}>{comment.status}</Badge>
                <span className="text-xs text-[var(--muted)]">{formatFirestoreDate(comment.createdAt, "recently")}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">{comment.body}</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--muted)]">{comment.authorName} · {comment.targetTitle}</p>
                {onResolve && comment.status === "open" ? (
                  <Button type="button" size="sm" variant="ghost" onClick={() => onResolve(comment.id)}>
                    Resolve
                  </Button>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </Card>
  );
}
