"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { PlanBadge } from "@/components/billing/plan-badge";
import { ProfileAvatar } from "@/components/shared/profile-avatar";
import { Button } from "@/components/ui/button";
import { getEffectivePlan } from "@/lib/billing/plans";
import { mapFirebaseError } from "@/lib/firebase/errors";

export function UserMenu() {
  const { profile, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const displayName = profile?.name || user?.displayName || "LaunchForge User";
  const email = profile?.email || user?.email || "No email";
  const photoURL = profile?.photoURL || user?.photoURL || null;
  const effectivePlan = getEffectivePlan(profile);

  async function handleLogout() {
    setBusy(true);
    setError(null);

    try {
      await logout();
      router.replace("/login");
    } catch (logoutError) {
      setError(mapFirebaseError(logoutError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        className="premium-focus flex h-10 min-w-10 items-center gap-2 rounded-full border border-[var(--border)] bg-white/55 p-1 pr-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-white/80"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Open profile menu"
      >
        <ProfileAvatar src={photoURL} name={displayName} email={email} className="h-8 w-8" />
        <span className="hidden max-w-28 truncate lg:block">{displayName}</span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="glass-panel absolute right-0 top-12 z-50 w-72 rounded-[1.35rem] p-4"
          >
            <div className="flex gap-3">
              <ProfileAvatar src={photoURL} name={displayName} email={email} className="h-11 w-11 rounded-2xl text-sm" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--foreground)]">{displayName}</p>
                <p className="truncate text-xs text-[var(--muted)]">{email}</p>
                <span className="mt-2 inline-flex">
                  <PlanBadge plan={effectivePlan} status={profile?.planStatus} />
                </span>
              </div>
            </div>
            {error ? <p className="mt-3 text-xs leading-5 text-[var(--danger)]">{error}</p> : null}
            <div className="mt-4 grid gap-2">
              <div className="rounded-2xl border border-[var(--border)] bg-white/45 px-3 py-2 text-xs leading-5 text-[var(--muted)]">
                Billing controls are available from the dashboard Billing page.
              </div>
              <Button
                type="button"
                variant="danger"
                className="w-full justify-center"
                onClick={handleLogout}
                disabled={busy}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {busy ? "Logging out..." : "Logout"}
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
