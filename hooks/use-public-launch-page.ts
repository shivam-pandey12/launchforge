"use client";

import { collection, doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  normalizePublicDispatchPost,
  normalizePublicLaunchPage
} from "@/lib/dispatch/firestore";
import type { PublicDispatchPost, PublicLaunchPage } from "@/lib/dispatch/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";

function sortPublicPosts(posts: PublicDispatchPost[]) {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const aTime = (a.publishedAt || a.updatedAt)?.toDate().getTime() || 0;
    const bTime = (b.publishedAt || b.updatedAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export function usePublicLaunchPage(publicSlug: string) {
  const db = getFirebaseDb();
  const [page, setPage] = useState<PublicLaunchPage | null>(null);
  const [posts, setPosts] = useState<PublicDispatchPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !publicSlug) {
      return;
    }

    return onSnapshot(
      doc(db, "publicLaunchPages", publicSlug),
      (snapshot) => {
        if (!snapshot.exists()) {
          setPage(null);
        } else {
          const nextPage = normalizePublicLaunchPage(snapshot.data());
          setPage(nextPage.isPublic && !nextPage.disabledByAdmin ? nextPage : null);
        }
        setError(null);
        setLoading(false);
      },
      () => {
        setPage(null);
        setError("This launch page is not public or could not be found.");
        setLoading(false);
      }
    );
  }, [db, publicSlug]);

  useEffect(() => {
    if (!db || !page?.isPublic || page.disabledByAdmin || !publicSlug) {
      return;
    }

    return onSnapshot(
      collection(db, "publicLaunchPages", publicSlug, "posts"),
      (snapshot) => {
        setPosts(sortPublicPosts(snapshot.docs.map(normalizePublicDispatchPost)));
        setPostsLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setPostsLoading(false);
      }
    );
  }, [db, page?.disabledByAdmin, page?.isPublic, publicSlug]);

  if (!db) {
    return { page: null, posts: [], loading: false, postsLoading: false, error: "Firebase is not configured yet." };
  }

  return { page, posts: page ? posts : [], loading, postsLoading: page ? postsLoading : false, error };
}

export function usePublicLaunchPost(publicSlug: string, postSlug: string) {
  const { page, loading: pageLoading, error: pageError } = usePublicLaunchPage(publicSlug);
  const db = getFirebaseDb();
  const [post, setPost] = useState<PublicDispatchPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db || !page?.isPublic || page.disabledByAdmin || !postSlug) {
      return;
    }

    return onSnapshot(
      doc(db, "publicLaunchPages", publicSlug, "posts", postSlug),
      (snapshot) => {
        setPost(snapshot.exists() ? normalizePublicDispatchPost(snapshot) : null);
        setError(null);
        setLoading(false);
      },
      () => {
        setPost(null);
        setError("This update is not public or could not be found.");
        setLoading(false);
      }
    );
  }, [db, page?.disabledByAdmin, page?.isPublic, postSlug, publicSlug]);

  if (!db) {
    return { page: null, post: null, loading: false, error: "Firebase is not configured yet." };
  }

  return {
    page,
    post: page ? post : null,
    loading: pageLoading || (page ? loading : false),
    error: pageError || error
  };
}
