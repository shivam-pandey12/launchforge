"use client";

import Link from "next/link";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { RoleBadge } from "@/components/collaboration/role-badge";
import { LoadingState } from "@/components/shared/loading-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/providers/auth-provider";
import { useInvitation } from "@/hooks/use-workspace";
import { acceptWorkspaceInvitation } from "@/lib/collaboration/api";
import { routes } from "@/lib/constants";
import { formatFirestoreDate } from "@/lib/date";

export function InvitePageClient({ token }: { token: string }) {
  const { user, profile, refreshProfile } = useAuth();
  const { invitation, loading, error } = useInvitation(token);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function accept() {
    setBusy(true);
    setMessage("");
    try {
      await acceptWorkspaceInvitation(user, token);
      await refreshProfile();
      setMessage("Invitation accepted. You can open the dashboard now.");
    } catch (nextError) {
      setMessage(nextError instanceof Error ? nextError.message : "Could not accept invitation.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="min-h-screen bg-[var(--background)] p-6"><LoadingState title="Opening invitation" description="Checking workspace invitation status." /></main>;
  if (error) return <main className="min-h-screen bg-[var(--background)] p-6"><Alert variant="error">{error}</Alert></main>;

  return (
    <main className="min-h-screen bg-[var(--background)] p-4 sm:p-6">
      <Card className="mx-auto mt-16 max-w-2xl p-8">
        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-5xl font-semibold text-[var(--foreground)]">Workspace invitation</h1>
        {!user ? (
          <p className="mt-4 text-[var(--muted)]">Sign in or create an account with the invited email address to view and accept this workspace invitation.</p>
        ) : !invitation ? (
          <p className="mt-4 text-[var(--muted)]">This invitation does not exist or is no longer available.</p>
        ) : (
          <>
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              {invitation.invitedByEmail} invited {invitation.email} to collaborate in LaunchForge.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <RoleBadge role={invitation.role} />
              <RoleBadge role={invitation.status} />
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">Expires {formatFirestoreDate(invitation.expiresAt, "later")}</p>
          </>
        )}
        {message ? <Alert className="mt-5" variant={message.includes("accepted") ? "success" : "warning"}>{message}</Alert> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {!user ? (
            <>
              <Link href={routes.login} className="premium-focus inline-flex h-11 items-center rounded-full bg-[var(--midnight)] px-5 text-sm font-semibold text-[var(--cream)]">Login</Link>
              <Link href={routes.signup} className="premium-focus inline-flex h-11 items-center rounded-full border border-[var(--border)] bg-white/60 px-5 text-sm font-semibold text-[var(--foreground)]">Sign up</Link>
            </>
          ) : (
            <Button onClick={accept} disabled={busy || !invitation || invitation.status !== "pending"}>
              Accept invitation
            </Button>
          )}
          {profile?.activeWorkspaceId ? <Link href={routes.dashboard} className="premium-focus inline-flex h-11 items-center rounded-full border border-[var(--border)] bg-white/60 px-5 text-sm font-semibold text-[var(--foreground)]">Open dashboard</Link> : null}
        </div>
      </Card>
    </main>
  );
}
