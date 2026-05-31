"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { normalizeDispatchPost } from "@/lib/dispatch/firestore";
import type { DispatchPost } from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

function sortPosts(posts: DispatchPost[]) {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const aTime = (a.publishedAt || a.updatedAt || a.createdAt)?.toDate().getTime() || 0;
    const bTime = (b.publishedAt || b.updatedAt || b.createdAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export function useProjectDispatch(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [posts, setPosts] = useState<DispatchPost[]>([]);
  const [loading, setLoading] = useState(Boolean(project));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!project || !user || !db) {
      return;
    }

    return onSnapshot(
      collection(db, "projects", project.id, "dispatchPosts"),
      (snapshot) => {
        const nextPosts = snapshot.docs
          .map(normalizeDispatchPost)
          .filter((post) => post.ownerId === user.uid);
        setPosts(sortPosts(nextPosts));
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, project, user]);

  const summary = useMemo(() => {
    const activePosts = posts.filter((post) => post.status !== "Archived");
    const publishedPosts = posts.filter((post) => post.status === "Published");
    const draftPosts = posts.filter((post) => post.status === "Draft");
    const archivedPosts = posts.filter((post) => post.status === "Archived");
    return {
      activePosts,
      publishedPosts,
      draftPosts,
      archivedPosts,
      latestPost: sortPosts(activePosts)[0] || null
    };
  }, [posts]);

  if (!user) return { posts: [], loading: false, error: null, ...summary };
  if (!db) return { posts: [], loading: false, error: "Firebase is not configured yet.", ...summary };

  return { posts, loading, error, ...summary };
}
