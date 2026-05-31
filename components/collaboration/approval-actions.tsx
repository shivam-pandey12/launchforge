"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { cancelApproval, decideApproval } from "@/lib/collaboration/api";
import type { ApprovalRecord, ApprovalStatus } from "@/lib/collaboration/types";

export function ApprovalActions({ approval }: { approval: ApprovalRecord }) {
  const { user } = useAuth();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(status: ApprovalStatus) {
    setBusy(true);
    setMessage("");
    try {
      if (status === "cancelled") {
        await cancelApproval(user, approval.id);
      } else {
        await decideApproval(user, approval.id, { status, decisionNote: note });
      }
      setMessage("Approval updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Approval update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 grid gap-3">
      <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Decision note" />
      {message ? <p className="text-sm text-[var(--muted)]">{message}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => submit("approved")} disabled={busy}>
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Approve
        </Button>
        <Button size="sm" variant="secondary" onClick={() => submit("changes_requested")} disabled={busy}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Request changes
        </Button>
        <Button size="sm" variant="ghost" onClick={() => submit("rejected")} disabled={busy}>
          <XCircle className="h-4 w-4" aria-hidden="true" />
          Reject
        </Button>
        <Button size="sm" variant="ghost" onClick={() => submit("cancelled")} disabled={busy}>
          Cancel request
        </Button>
      </div>
    </div>
  );
}
