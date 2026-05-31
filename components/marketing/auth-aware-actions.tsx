"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { ProfileAvatar } from "@/components/shared/profile-avatar";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/constants";
import { cn } from "@/lib/utils";

function getDisplayName({
  profileName,
  displayName,
  email
}: {
  profileName?: string | null;
  displayName?: string | null;
  email?: string | null;
}) {
  return profileName || displayName || email?.split("@")[0] || "Profile";
}

function AuthLoadingPills({ mobile = false }: { mobile?: boolean }) {
  return (
    <div className={cn("items-center gap-2", mobile ? "grid grid-cols-2" : "hidden lg:flex")}>
      <span className={cn("h-11 animate-pulse rounded-full border border-[var(--border)] bg-white/48", mobile ? "w-full" : "w-20")} />
      <span className={cn("h-11 animate-pulse rounded-full bg-[rgba(236,215,163,0.42)]", mobile ? "w-full" : "w-28")} />
    </div>
  );
}

export function MarketingAuthActions({
  mobile = false,
  onNavigate
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <AuthLoadingPills mobile={mobile} />;
  }

  if (user) {
    const displayName = getDisplayName({
      profileName: profile?.name,
      displayName: user.displayName,
      email: user.email
    });
    const photoURL = profile?.photoURL || user.photoURL || null;

    return (
      <div className={cn("items-center gap-2", mobile ? "grid" : "hidden lg:flex")}>
        <Link
          href={routes.dashboard}
          onClick={onNavigate}
          className={cn(
            "premium-focus inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[rgba(185,155,85,0.34)] bg-[var(--gold-soft)] px-4 text-sm font-semibold text-[#11100d] shadow-[0_14px_34px_rgba(155,113,48,0.16)] transition hover:bg-[#e8cd86] hover:text-[#11100d]",
            mobile ? "w-full" : ""
          )}
        >
          <ProfileAvatar src={photoURL} name={displayName} email={user.email} className="h-8 w-8" />
          <span className="min-w-0 truncate">{mobile ? displayName : "Dashboard"}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("items-center gap-2", mobile ? "grid grid-cols-2" : "hidden lg:flex")}>
      <Link href={routes.login} onClick={onNavigate} className={buttonVariants({ variant: mobile ? "secondary" : "ghost" })}>
        Login
      </Link>
      <Link href={routes.signup} onClick={onNavigate} className={buttonVariants({ variant: "primary" })}>
        Start free
      </Link>
    </div>
  );
}

export function HeroAuthCtas() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mt-8 flex flex-col gap-3 sm:flex-row" aria-label="Loading account actions">
        <span className="h-12 w-full animate-pulse rounded-full bg-[rgba(236,215,163,0.42)] sm:w-44" />
        <span className="h-12 w-full animate-pulse rounded-full border border-[var(--border)] bg-white/48 sm:w-56" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href={routes.dashboard} className={buttonVariants({ variant: "primary", size: "lg" })}>
          Open dashboard
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href={routes.projects} className={buttonVariants({ variant: "secondary", size: "lg" })}>
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          View projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <Link href={routes.signup} className={buttonVariants({ variant: "primary", size: "lg" })}>
        Start free
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <Link href={routes.demo} className={buttonVariants({ variant: "secondary", size: "lg" })}>
        View demo
      </Link>
    </div>
  );
}
