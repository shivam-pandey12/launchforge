"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizePublicSettings } from "@/lib/dispatch/firestore";
import type { PublicSettings } from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export function usePublicSettings(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [loading, setLoading] = useState(Boolean(project));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!project || !user || !db) {
      return;
    }

    return onSnapshot(
      doc(db, "projects", project.id, "publicSettings", "profile"),
      (snapshot) => {
        setSettings(snapshot.exists() ? normalizePublicSettings(snapshot.data()) : null);
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, project, user]);

  if (!user) return { settings: null, loading: false, error: null };
  if (!db) return { settings: null, loading: false, error: "Firebase is not configured yet." };

  return { settings, loading, error };
}
