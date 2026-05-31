"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeCaption } from "@/lib/captions/firestore";
import type { Caption } from "@/lib/captions/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export type CaptionProjectSummary = {
  projectId: string;
  savedCount: number;
  archivedCount: number;
  copiedCount: number;
  latestCaption: Caption | null;
};

export type CaptionSummariesByProject = Record<string, CaptionProjectSummary>;

function summarize(projectId: string, captions: Caption[]): CaptionProjectSummary {
  const activeCaptions = captions.filter((caption) => caption.status !== "Archived");
  const latestCaption = [...captions].sort((a, b) => {
    const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  })[0] || null;

  return {
    projectId,
    savedCount: activeCaptions.length,
    archivedCount: captions.length - activeCaptions.length,
    copiedCount: captions.reduce((total, caption) => total + caption.copiedCount, 0),
    latestCaption
  };
}

export function useProjectCaptionSummaries(projects: LaunchProject[]) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [summaries, setSummaries] = useState<CaptionSummariesByProject>({});
  const [error, setError] = useState<string | null>(null);
  const projectIds = useMemo(() => projects.map((project) => project.id).sort(), [projects]);

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const unsubscribers = projectIds.map((projectId) =>
      onSnapshot(
        collection(db, "projects", projectId, "captions"),
        (snapshot) => {
          const captions = snapshot.docs
            .map(normalizeCaption)
            .filter((caption) => caption.ownerId === user.uid);
          setSummaries((current) => ({
            ...current,
            [projectId]: summarize(projectId, captions)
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

  if (!user) return { summaries: {}, loading: false, error: null };
  if (!db) return { summaries: {}, loading: false, error: "Firebase is not configured yet." };
  if (projectIds.length === 0) return { summaries: {}, loading: false, error };

  const scopedSummaries = Object.fromEntries(
    projectIds.map((projectId) => [
      projectId,
      summaries[projectId] || {
        projectId,
        savedCount: 0,
        archivedCount: 0,
        copiedCount: 0,
        latestCaption: null
      }
    ])
  ) as CaptionSummariesByProject;
  const loading = !projectIds.every((projectId) =>
    Object.prototype.hasOwnProperty.call(summaries, projectId)
  );

  return { summaries: scopedSummaries, loading, error };
}

