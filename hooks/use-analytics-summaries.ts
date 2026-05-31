"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeAnalyticsDailyRollup, normalizePostAnalyticsDailyRollup } from "@/lib/analytics/firestore";
import {
  buildAnalyticsSummary,
  filterDailyByRange,
  mergeCounterMaps,
  postRowsTotal,
  seriesFromDaily,
  topCounterKey,
  totalsFromDaily
} from "@/lib/analytics/summary";
import type {
  AnalyticsDailyRollup,
  AnalyticsProjectRecord,
  AnalyticsRange,
  PostAnalyticsDailyRollup
} from "@/lib/analytics/types";
import { normalizePublicDispatchPost } from "@/lib/dispatch/firestore";
import type { PublicDispatchPost } from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";
import { useDispatchSummaries, type DispatchProjectSummary } from "./use-dispatch-summaries";

type PostDailyByProject = Record<string, Record<string, PostAnalyticsDailyRollup[]>>;

function buildRecord({
  project,
  summary,
  daily,
  posts,
  postDaily,
  range
}: {
  project: LaunchProject;
  summary: DispatchProjectSummary | undefined;
  daily: AnalyticsDailyRollup[];
  posts: PublicDispatchPost[];
  postDaily: Record<string, PostAnalyticsDailyRollup[]>;
  range: AnalyticsRange;
}): AnalyticsProjectRecord {
  const filteredDaily = filterDailyByRange(daily, range);
  const filteredPostDaily = Object.fromEntries(
    Object.entries(postDaily).map(([postSlug, rows]) => [postSlug, filterDailyByRange(rows, range)])
  );
  const totals = totalsFromDaily(filteredDaily);
  const sourceCounts = mergeCounterMaps(filteredDaily.map((row) => row.sourceCounts));
  const deviceCounts = mergeCounterMaps(filteredDaily.map((row) => row.deviceCounts));
  const topPost = [...posts]
    .sort((a, b) => {
      const aTotals = postRowsTotal(filteredPostDaily[a.slug] || []);
      const bTotals = postRowsTotal(filteredPostDaily[b.slug] || []);
      return bTotals.views + bTotals.shares - (aTotals.views + aTotals.shares);
    })[0] || null;

  return {
    project,
    settings: summary?.settings || null,
    publicPage: summary?.publicPage || null,
    posts,
    daily: filteredDaily,
    postDaily: filteredPostDaily,
    totals,
    series: seriesFromDaily(filteredDaily),
    topSource: topCounterKey(sourceCounts) || "none",
    topDevice: topCounterKey(deviceCounts) || "none",
    topPost
  };
}

export function useAnalyticsSummaries(projects: LaunchProject[], range: AnalyticsRange = "30d") {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const { summaries: dispatchSummaries, loading: dispatchLoading, error: dispatchError } = useDispatchSummaries(projects);
  const [dailyByProject, setDailyByProject] = useState<Record<string, AnalyticsDailyRollup[]>>({});
  const [postsByProject, setPostsByProject] = useState<Record<string, PublicDispatchPost[]>>({});
  const [postDailyByProject, setPostDailyByProject] = useState<PostDailyByProject>({});
  const [error, setError] = useState<string | null>(null);

  const projectIds = useMemo(() => projects.map((project) => project.id).sort(), [projects]);
  const slugEntries = useMemo(
    () =>
      projectIds.map((projectId) => {
        const slug = dispatchSummaries[projectId]?.settings?.publicSlug || "";
        return `${projectId}:${slug}`;
      }),
    [dispatchSummaries, projectIds]
  );
  const slugKey = slugEntries.join("|");
  const postEntries = useMemo(
    () =>
      projectIds.flatMap((projectId) => {
        const slug = dispatchSummaries[projectId]?.settings?.publicSlug || "";
        return (postsByProject[projectId] || []).map((post) => `${projectId}:${slug}:${post.slug}`);
      }),
    [dispatchSummaries, projectIds, postsByProject]
  );
  const postKey = postEntries.join("|");

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const slugByProject = Object.fromEntries((slugKey ? slugKey.split("|") : []).map((entry) => {
      const [projectId, slug] = entry.split(":");
      return [projectId, slug || ""];
    }));
    const unsubscribers = projectIds.flatMap((projectId) => {
      const slug = slugByProject[projectId] || "";
      if (!slug) {
        setDailyByProject((current) => ({ ...current, [projectId]: [] }));
        setPostsByProject((current) => ({ ...current, [projectId]: [] }));
        return [];
      }

      return [
        onSnapshot(
          collection(db, "publicLaunchPages", slug, "analyticsDaily"),
          (snapshot) => {
            const rows = snapshot.docs
              .map(normalizeAnalyticsDailyRollup)
              .filter((row) => row.ownerId === user.uid);
            setDailyByProject((current) => ({ ...current, [projectId]: rows }));
            setError(null);
          },
          (snapshotError) => setError(mapFirebaseError(snapshotError))
        ),
        onSnapshot(
          collection(db, "publicLaunchPages", slug, "posts"),
          (snapshot) => {
            const posts = snapshot.docs
              .map(normalizePublicDispatchPost)
              .filter((post) => post.ownerId === user.uid);
            setPostsByProject((current) => ({ ...current, [projectId]: posts }));
            setError(null);
          },
          (snapshotError) => setError(mapFirebaseError(snapshotError))
        )
      ];
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [db, projectIds, slugKey, user]);

  useEffect(() => {
    if (!user || !db || projectIds.length === 0) return;

    const unsubscribers = (postKey ? postKey.split("|") : []).flatMap((entry) => {
      const [projectId, slug, postSlug] = entry.split(":");
      if (!projectId || !slug || !postSlug) return [];
      return [
        onSnapshot(
          collection(db, "publicLaunchPages", slug, "posts", postSlug, "analyticsDaily"),
          (snapshot) => {
            const rows = snapshot.docs
              .map(normalizePostAnalyticsDailyRollup)
              .filter((row) => row.ownerId === user.uid);
            setPostDailyByProject((current) => ({
              ...current,
              [projectId]: {
                ...(current[projectId] || {}),
                [postSlug]: rows
              }
            }));
            setError(null);
          },
          (snapshotError) => setError(mapFirebaseError(snapshotError))
        )
      ];
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [db, postKey, projectIds.length, user]);

  const records = projects.map((project) =>
    buildRecord({
      project,
      summary: dispatchSummaries[project.id],
      daily: dailyByProject[project.id] || [],
      posts: postsByProject[project.id] || [],
      postDaily: postDailyByProject[project.id] || {},
      range
    })
  );

  if (!user) return { ...buildAnalyticsSummary([]), loading: false, error: null };
  if (!db) return { ...buildAnalyticsSummary([]), loading: false, error: "Firebase is not configured yet." };

  return {
    ...buildAnalyticsSummary(records),
    loading: dispatchLoading,
    error: error || dispatchError
  };
}

export function useProjectAnalytics(project: LaunchProject | null, range: AnalyticsRange = "30d") {
  const projects = useMemo(() => (project ? [project] : []), [project]);
  const summary = useAnalyticsSummaries(projects, range);
  return {
    ...summary,
    record: project ? summary.records.find((item) => item.project.id === project.id) || null : null
  };
}
