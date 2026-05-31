"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { normalizeBrandProfile } from "@/lib/brand-vault/firestore";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import type { LaunchProject } from "@/types/project";

export function useBrandVault(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [state, setState] = useState<{
    projectId: string;
    profile: BrandVaultProfile | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!project || !user || !db) {
      return;
    }

    return onSnapshot(
      doc(db, "projects", project.id, "brandVault", "profile"),
      (snapshot) => {
        let nextProfile: BrandVaultProfile | null = null;
        if (!snapshot.exists()) {
          nextProfile = null;
        } else {
          const normalizedProfile = normalizeBrandProfile(snapshot.data());
          nextProfile = normalizedProfile.ownerId === user.uid ? normalizedProfile : null;
        }

        setState({ projectId: project.id, profile: nextProfile, error: null });
      },
      (snapshotError) => {
        setState({ projectId: project.id, profile: null, error: mapFirebaseError(snapshotError) });
      }
    );
  }, [db, project, user]);

  if (!project || !user) {
    return { profile: null, loading: false, error: null };
  }

  if (!db) {
    return { profile: null, loading: false, error: "Firebase is not configured yet." };
  }

  const currentState = state?.projectId === project.id ? state : null;
  return {
    profile: currentState?.profile || null,
    loading: !currentState,
    error: currentState?.error || null
  };
}
