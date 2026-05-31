"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeCaption } from "@/lib/captions/firestore";
import type { Caption } from "@/lib/captions/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export function sortCaptionsNewestFirst(captions: Caption[]) {
  return [...captions].sort((a, b) => {
    const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export function useProjectCaptions(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [state, setState] = useState<{
    projectId: string;
    captions: Caption[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!project || !user || !db) return;

    return onSnapshot(
      collection(db, "projects", project.id, "captions"),
      (snapshot) => {
        const captions = snapshot.docs
          .map(normalizeCaption)
          .filter((caption) => caption.ownerId === user.uid);
        setState({
          projectId: project.id,
          captions: sortCaptionsNewestFirst(captions),
          error: null
        });
      },
      (snapshotError) => {
        setState({ projectId: project.id, captions: [], error: mapFirebaseError(snapshotError) });
      }
    );
  }, [db, project, user]);

  if (!project || !user) return { captions: [], loading: false, error: null };
  if (!db) return { captions: [], loading: false, error: "Firebase is not configured yet." };

  const currentState = state?.projectId === project.id ? state : null;
  return {
    captions: currentState?.captions || [],
    loading: !currentState,
    error: currentState?.error || null
  };
}

