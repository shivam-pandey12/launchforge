"use client";

import Link from "next/link";
import { useState } from "react";
import { Settings, ShieldCheck } from "lucide-react";
import { RoleBadge } from "@/components/collaboration/role-badge";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/hooks/use-workspace";
import { archiveWorkspace, saveWorkspaceSettings } from "@/lib/collaboration/api";
import type { Workspace, WorkspaceMember } from "@/lib/collaboration/types";
import { routes } from "@/lib/constants";
import { formatFirestoreDate } from "@/lib/date";

export function WorkspaceSettingsClient() {
  const { workspace, currentMember, members, loading, error } = useWorkspace();
  if (loading) return <LoadingState title="Opening workspace settings" description="Loading workspace profile and access controls." />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!workspace) return <Alert variant="warning">Workspace not found.</Alert>;
  return <WorkspaceSettingsForm workspace={workspace} currentMember={currentMember} members={members} />;
}

function WorkspaceSettingsForm({
  workspace,
  currentMember,
  members
}: {
  workspace: Workspace;
  currentMember: WorkspaceMember | null;
  members: WorkspaceMember[];
}) {
  const { user } = useAuth();
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const canManage = currentMember?.role === "owner" || currentMember?.role === "admin";

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      await saveWorkspaceSettings(user, { workspaceId: workspace.id, name, description });
      setMessage("Workspace settings saved.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not save workspace settings.");
    } finally {
      setBusy(false);
    }
  }

  async function archive() {
    if (!confirm("Archive this workspace? Existing data is not deleted, but it will be marked archived.")) return;
    setBusy(true);
    setMessage("");
    try {
      await archiveWorkspace(user, workspace.id);
      setMessage("Workspace archived.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not archive workspace.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Workspace settings"
        title={workspace.name}
        description="Review workspace identity, ownership, plan, and access guardrails."
        ctaLabel="Team"
        ctaHref={routes.team}
      />
      {message ? <Alert variant={message.includes("saved") || message.includes("archived") ? "success" : "warning"}>{message}</Alert> : null}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Settings className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Workspace profile</h2>
          </div>
          <div className="mt-5 grid gap-4">
            <div>
              <Label htmlFor="workspace-name">Name</Label>
              <Input id="workspace-name" value={name} onChange={(event) => setName(event.target.value)} disabled={!canManage || busy} />
            </div>
            <div>
              <Label htmlFor="workspace-description">Description</Label>
              <Textarea id="workspace-description" value={description} onChange={(event) => setDescription(event.target.value)} disabled={!canManage || busy} />
            </div>
            <Button onClick={save} disabled={!canManage || busy}>Save workspace</Button>
          </div>
          <dl className="mt-5 grid gap-3">
            <Info label="Slug" value={workspace.slug} />
            <Info label="Created" value={formatFirestoreDate(workspace.createdAt, "recently")} />
          </dl>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Access</h2>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant="gold">{workspace.plan}</Badge>
            <RoleBadge role={currentMember?.role || "viewer"} />
            <Badge variant="soft">{members.filter((member) => member.status === "active").length} active members</Badge>
          </div>
          <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
            Owner transfer stays manual in Phase 16. Billing remains managed from the billing dashboard.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={routes.billing} className="inline-flex text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open billing
            </Link>
            <button type="button" onClick={archive} disabled={busy || currentMember?.role !== "owner"} className="premium-focus text-sm font-semibold text-[var(--muted)] underline-offset-4 hover:text-[var(--foreground)] hover:underline disabled:cursor-not-allowed disabled:opacity-50">
              Archive workspace
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-[var(--border)] bg-white/45 p-4"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">{label}</p><p className="mt-2 break-words text-sm font-semibold text-[var(--foreground)]">{value}</p></div>;
}
