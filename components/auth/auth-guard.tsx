"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/components/providers/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, isConfigured, configMessage } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isConfigured && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isConfigured, loading, pathname, router, user]);

  if (!isConfigured) {
    return (
      <div className="p-6">
        <Alert variant="warning">{configMessage}</Alert>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <LoadingState
        title="Checking your workspace"
        description="Verifying your LaunchForge session before opening the dashboard."
      />
    );
  }

  return <>{children}</>;
}
