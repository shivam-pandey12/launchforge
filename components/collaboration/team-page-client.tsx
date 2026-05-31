"use client";

import { useState } from "react";
import { Copy, UserPlus, Users } from "lucide-react";
import { PlanBadge } from "@/components/billing/plan-badge";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { RoleBadge } from "@/components/collaboration/role-badge";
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
import { useAuth } from "@/components/providers/auth-provider";
import { useWorkspace } from "@/hooks/use-workspace";
import { inviteWorkspaceMember, removeWorkspaceMember, updateWorkspaceMemberRole } from "@/lib/collaboration/api";
import { workspaceRoles, type WorkspaceRole } from "@/lib/collaboration/types";
import { canUseFeature, formatLimit, getEffectiveEntitlements, getEffectivePlan, getUpgradeMessage } from "@/lib/billing/plans";
import { formatFirestoreDate } from "@/lib/date";

export function TeamPageClient() {
  const { user, profile } = useAuth();
  const { workspace, members, invitations, currentMember, loading, error } = useWorkspace();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceRole>("editor");
  const [message, setMessage] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [busy, setBusy] = useState(false);
  const entitlements = getEffectiveEntitlements(profile);
  const effectivePlan = getEffectivePlan(profile);
  const activeMembers = members.filter((member) => member.status === "active");
  const pendingInvites = invitations.filter((invite) => invite.status === "pending");
  const canManage = currentMember?.role === "owner" || currentMember?.role === "admin";
  const memberLimitReached = !canUseFeature({ featureKey: "invite_team_member", used: activeMembers.length + pendingInvites.length, profile });

  async function invite() {
    if (!workspace) return;
    setBusy(true);
    setMessage("");
    setInviteLink("");
    try {
      if (memberLimitReached) {
        setMessage(getUpgradeMessage("invite_team_member"));
        return;
      }
      const result = await inviteWorkspaceMember(user, { workspaceId: workspace.id, email, role });
      setInviteLink(result.inviteLink);
      setEmail("");
      setMessage("Invitation created. Copy the link and send it manually.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not create invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(memberId: string, nextRole: WorkspaceRole) {
    if (!workspace) return;
    setBusy(true);
    setMessage("");
    try {
      await updateWorkspaceMemberRole(user, { workspaceId: workspace.id, memberId, role: nextRole });
      setMessage("Member role updated.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not update member role.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(memberId: string) {
    if (!workspace) return;
    setBusy(true);
    setMessage("");
    try {
      await removeWorkspaceMember(user, { workspaceId: workspace.id, memberId });
      setMessage("Member removed.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not remove member.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingState title="Opening team workspace" description="Preparing workspace members and invitations." />;
  if (error) return <Alert variant="error">{error}</Alert>;
  if (!workspace) return <EmptyState icon={Users} title="Workspace unavailable" description="Create or refresh your personal workspace to manage team access." />;

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Team / Client Mode"
        title={workspace.name}
        description="Invite collaborators, manage roles, and prepare controlled client review workflows."
        ctaLabel="Workspace settings"
        ctaHref={`/dashboard/workspaces/${workspace.id}/settings`}
      />

      <section className="grid gap-4 md:grid-cols-4">
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Plan</p><div className="mt-3"><PlanBadge plan={effectivePlan} /></div></Card>
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Members</p><p className="mt-2 font-display text-4xl font-semibold">{activeMembers.length}/{formatLimit(entitlements.maxWorkspaceMembers)}</p></Card>
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Pending invites</p><p className="mt-2 font-display text-4xl font-semibold">{pendingInvites.length}</p></Card>
        <Card className="p-5"><p className="text-sm text-[var(--muted)]">Your role</p><div className="mt-3"><RoleBadge role={currentMember?.role || "owner"} /></div></Card>
      </section>

      {message ? <Alert variant={message.includes("Upgrade") || message.includes("limit") ? "warning" : "success"}>{message}</Alert> : null}
      {inviteLink ? (
        <Card className="p-5">
          <p className="text-sm font-semibold text-[var(--foreground)]">Manual invite link</p>
          <div className="mt-3 flex flex-col gap-3 md:flex-row">
            <Input value={inviteLink} readOnly />
            <Button type="button" onClick={() => navigator.clipboard?.writeText(inviteLink)}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy
            </Button>
          </div>
        </Card>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <UserPlus className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Invite member</h2>
          </div>
          {!canManage ? <Alert variant="warning" className="mt-5">Only workspace owners and admins can invite members.</Alert> : null}
          {memberLimitReached ? <div className="mt-5"><UpgradePrompt message={getUpgradeMessage("invite_team_member")} /></div> : null}
          <div className="mt-5 grid gap-4">
            <div><Label>Email</Label><Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="client@example.com" /></div>
            <div>
              <Label>Role</Label>
              <Select value={role} onChange={(event) => setRole(event.target.value as WorkspaceRole)}>
                {workspaceRoles.filter((item) => item !== "owner").map((item) => <option key={item} value={item}>{item}</option>)}
              </Select>
            </div>
            <Button onClick={invite} disabled={busy || !canManage || memberLimitReached}>Create invite link</Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Active members</h2>
          <div className="mt-5 grid gap-3">
            {activeMembers.map((member) => (
              <div key={member.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">{member.name}</p>
                    <p className="text-sm text-[var(--muted)]">{member.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={member.role} />
                    {canManage && member.role !== "owner" ? (
                      <Select value={member.role} onChange={(event) => changeRole(member.id, event.target.value as WorkspaceRole)} className="max-w-36">
                        {workspaceRoles.filter((item) => item !== "owner").map((item) => <option key={item} value={item}>{item}</option>)}
                      </Select>
                    ) : null}
                    {canManage && member.role !== "owner" ? <Button size="sm" variant="ghost" onClick={() => remove(member.id)} disabled={busy}>Remove</Button> : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card className="p-6">
        <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Pending invitations</h2>
        <div className="mt-5 grid gap-3">
          {pendingInvites.length === 0 ? <p className="text-sm text-[var(--muted)]">No pending invitations.</p> : pendingInvites.map((invite) => (
            <div key={invite.id} className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white/45 p-4 md:flex-row md:items-center md:justify-between">
              <div><p className="font-semibold text-[var(--foreground)]">{invite.email}</p><p className="text-sm text-[var(--muted)]">Invited {formatFirestoreDate(invite.createdAt, "recently")}</p></div>
              <div className="flex gap-2"><RoleBadge role={invite.role} /><Badge variant="outline">{invite.status}</Badge></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
