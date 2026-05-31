"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeBrandProfile } from "@/lib/brand-vault/firestore";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export type BrandProfilesByProject = Record<string, BrandVaultProfile | null>;

export function useBrandVaultProfiles(projects: LaunchProject[]) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [profiles, setProfiles] = useState<BrandProfilesByProject>({});
  const [error, setError] = useState<string | null>(null);
  const projectIds = useMemo(() => projects.map((project) => project.id).sort(), [projects]);

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) {
      return;
    }

    const unsubscribers = projectIds.map((projectId) =>
      onSnapshot(
        doc(db, "projects", projectId, "brandVault", "profile"),
        (snapshot) => {
          setProfiles((current) => ({
            ...current,
            [projectId]: snapshot.exists() ? normalizeBrandProfile(snapshot.data()) : null
          }));
          setError(null);
        },
        (snapshotError) => {
          setError(mapFirebaseError(snapshotError));
        }
      )
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [db, projectIds, user]);

  if (!user) {
    return { profiles: {}, loading: false, error: null };
  }

  if (!db) {
    return { profiles: {}, loading: false, error: "Firebase is not configured yet." };
  }

  if (projectIds.length === 0) {
    return { profiles: {}, loading: false, error };
  }

  const scopedProfiles = Object.fromEntries(
    projectIds.map((projectId) => [projectId, profiles[projectId] ?? null])
  );
  const loading = !projectIds.every((projectId) =>
    Object.prototype.hasOwnProperty.call(profiles, projectId)
  );

  return { profiles: scopedProfiles, loading, error };
}
