"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/components/providers/auth-provider";

export function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, router, user]);

  if (loading || user) {
    return (
      <LoadingState
        title="Preparing your session"
        description="Checking whether your LaunchForge workspace is already open."
      />
    );
  }

  return <>{children}</>;
}
