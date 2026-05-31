"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { normalizeLaunchDesign } from "@/lib/launch-studio/firestore";
import type { LaunchDesign } from "@/lib/launch-studio/types";
import type { LaunchProject } from "@/types/project";

export function sortLaunchDesignsNewestFirst(designs: LaunchDesign[]) {
  return [...designs].sort((a, b) => {
    const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export function useProjectLaunchDesigns(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [state, setState] = useState<{
    projectId: string;
    designs: LaunchDesign[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!project || !user || !db) return;

    return onSnapshot(
      collection(db, "projects", project.id, "launchDesigns"),
      (snapshot) => {
        const designs = snapshot.docs
          .map(normalizeLaunchDesign)
          .filter((design) => design.ownerId === user.uid);
        setState({
          projectId: project.id,
          designs: sortLaunchDesignsNewestFirst(designs),
          error: null
        });
      },
      (snapshotError) => {
        setState({ projectId: project.id, designs: [], error: mapFirebaseError(snapshotError) });
      }
    );
  }, [db, project, user]);

  if (!project || !user) return { designs: [], loading: false, error: null };
  if (!db) return { designs: [], loading: false, error: "Firebase is not configured yet." };

  const currentState = state?.projectId === project.id ? state : null;
  return {
    designs: currentState?.designs || [],
    loading: !currentState,
    error: currentState?.error || null
  };
}
