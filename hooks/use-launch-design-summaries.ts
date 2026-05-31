"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { normalizeLaunchDesign } from "@/lib/launch-studio/firestore";
import type { LaunchDesign } from "@/lib/launch-studio/types";
import type { LaunchProject } from "@/types/project";

export type LaunchDesignProjectSummary = {
  projectId: string;
  savedCount: number;
  archivedCount: number;
  exportedCount: number;
  latestDesign: LaunchDesign | null;
};

export type LaunchDesignSummariesByProject = Record<string, LaunchDesignProjectSummary>;

function summarize(projectId: string, designs: LaunchDesign[]): LaunchDesignProjectSummary {
  const activeDesigns = designs.filter((design) => design.status !== "Archived");
  const latestDesign = [...designs].sort((a, b) => {
    const aTime = (a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  })[0] || null;

  return {
    projectId,
    savedCount: activeDesigns.length,
    archivedCount: designs.length - activeDesigns.length,
    exportedCount: designs.reduce((total, design) => total + design.exportedCount, 0),
    latestDesign
  };
}

export function useLaunchDesignSummaries(projects: LaunchProject[]) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [summaries, setSummaries] = useState<LaunchDesignSummariesByProject>({});
  const [error, setError] = useState<string | null>(null);
  const projectIds = useMemo(() => projects.map((project) => project.id).sort(), [projects]);

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const unsubscribers = projectIds.map((projectId) =>
      onSnapshot(
        collection(db, "projects", projectId, "launchDesigns"),
        (snapshot) => {
          const designs = snapshot.docs
            .map(normalizeLaunchDesign)
            .filter((design) => design.ownerId === user.uid);
          setSummaries((current) => ({
            ...current,
            [projectId]: summarize(projectId, designs)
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
        exportedCount: 0,
        latestDesign: null
      }
    ])
  ) as LaunchDesignSummariesByProject;
  const loading = !projectIds.every((projectId) =>
    Object.prototype.hasOwnProperty.call(summaries, projectId)
  );

  return { summaries: scopedSummaries, loading, error };
}
