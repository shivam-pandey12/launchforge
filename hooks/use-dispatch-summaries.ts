"use client";

import { collection, doc, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeDispatchPost, normalizePublicLaunchPage, normalizePublicSettings } from "@/lib/dispatch/firestore";
import type { DispatchPost, PublicLaunchPage, PublicSettings } from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export type DispatchProjectSummary = {
  projectId: string;
  settings: PublicSettings | null;
  publicPage: PublicLaunchPage | null;
  publishedCount: number;
  draftCount: number;
  archivedCount: number;
  latestPost: DispatchPost | null;
};

export type DispatchSummariesByProject = Record<string, DispatchProjectSummary>;

function summarize(
  projectId: string,
  posts: DispatchPost[],
  settings: PublicSettings | null,
  publicPage: PublicLaunchPage | null
): DispatchProjectSummary {
  const active = posts.filter((post) => post.status !== "Archived");
  const latestPost = [...active].sort((a, b) => {
    const aTime = (a.publishedAt || a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.publishedAt || b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  })[0] || null;

  return {
    projectId,
    settings,
    publicPage,
    publishedCount: posts.filter((post) => post.status === "Published").length,
    draftCount: posts.filter((post) => post.status === "Draft").length,
    archivedCount: posts.filter((post) => post.status === "Archived").length,
    latestPost
  };
}

export function useDispatchSummaries(projects: LaunchProject[]) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [postsByProject, setPostsByProject] = useState<Record<string, DispatchPost[]>>({});
  const [settingsByProject, setSettingsByProject] = useState<Record<string, PublicSettings | null>>({});
  const [publicPageByProject, setPublicPageByProject] = useState<Record<string, PublicLaunchPage | null>>({});
  const [error, setError] = useState<string | null>(null);
  const projectIds = useMemo(() => projects.map((project) => project.id).sort(), [projects]);
  const publicSlugEntries = useMemo(
    () =>
      projectIds
        .map((projectId) => {
          const settings = settingsByProject[projectId];
          return settings?.publicSlug ? `${projectId}:${settings.publicSlug}` : "";
        })
        .filter(Boolean)
        .sort(),
    [projectIds, settingsByProject]
  );

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const unsubscribers = projectIds.flatMap((projectId) => [
      onSnapshot(
        collection(db, "projects", projectId, "dispatchPosts"),
        (snapshot) => {
          const posts = snapshot.docs
            .map(normalizeDispatchPost)
            .filter((post) => post.ownerId === user.uid);
          setPostsByProject((current) => ({ ...current, [projectId]: posts }));
          setError(null);
        },
        (snapshotError) => setError(mapFirebaseError(snapshotError))
      ),
      onSnapshot(
        doc(db, "projects", projectId, "publicSettings", "profile"),
        (snapshot) => {
          setSettingsByProject((current) => ({
            ...current,
            [projectId]: snapshot.exists() ? normalizePublicSettings(snapshot.data()) : null
          }));
          setError(null);
        },
        (snapshotError) => setError(mapFirebaseError(snapshotError))
      )
    ]);

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [db, projectIds, user]);

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const unsubscribers = projectIds.flatMap((projectId) => {
      const settings = settingsByProject[projectId];
      if (!settings?.publicSlug) {
        setPublicPageByProject((current) => ({ ...current, [projectId]: null }));
        return [];
      }

      return onSnapshot(
        doc(db, "publicLaunchPages", settings.publicSlug),
        (snapshot) => {
          setPublicPageByProject((current) => ({
            ...current,
            [projectId]: snapshot.exists() ? normalizePublicLaunchPage(snapshot.data()) : null
          }));
          setError(null);
        },
        (snapshotError) => setError(mapFirebaseError(snapshotError))
      );
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [db, projectIds, publicSlugEntries, settingsByProject, user]);

  if (!user) return { summaries: {}, loading: false, error: null };
  if (!db) return { summaries: {}, loading: false, error: "Firebase is not configured yet." };
  if (projectIds.length === 0) return { summaries: {}, loading: false, error };

  const summaries = Object.fromEntries(
    projectIds.map((projectId) => [
      projectId,
      summarize(
        projectId,
        postsByProject[projectId] || [],
        settingsByProject[projectId] || null,
        publicPageByProject[projectId] || null
      )
    ])
  ) as DispatchSummariesByProject;
  const loading = !projectIds.every(
    (projectId) =>
      Object.prototype.hasOwnProperty.call(postsByProject, projectId) &&
      Object.prototype.hasOwnProperty.call(settingsByProject, projectId)
  );

  return { summaries, loading, error };
}
