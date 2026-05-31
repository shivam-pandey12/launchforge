"use client";

import type { ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Alert } from "@/components/ui/alert";
import { routes } from "@/lib/constants";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, profile, loading, error } = useAuth();

  if (loading) {
    return <LoadingState title="Checking admin access" description="Verifying your LaunchForge role." />;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!user || !profile) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Admin login required"
        description="Sign in with an owner or admin account before opening LaunchForge Admin."
        ctaLabel="Go to login"
        ctaHref={routes.login}
      />
    );
  }

  if (profile.role !== "owner" && profile.role !== "admin") {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Access denied"
        description="This area is only available to LaunchForge owner/admin accounts. Set the initial owner role manually in Firestore."
        ctaLabel="Back to dashboard"
        ctaHref={routes.dashboard}
      />
    );
  }

  return <>{children}</>;
}
