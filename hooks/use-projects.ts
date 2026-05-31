"use client";

import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { normalizeProject, sortProjectsNewestFirst } from "@/lib/projects";
import type { LaunchProject } from "@/types/project";

export function useUserProjects({ archived = false }: { archived?: boolean } = {}) {
  const { user, profile } = useAuth();
  const db = getFirebaseDb();
  const [projects, setProjects] = useState<LaunchProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db) {
      return;
    }

    const nextById = new Map<string, LaunchProject>();
    let ownerLoaded = false;
    let workspaceLoaded = !profile?.activeWorkspaceId;

    function publish() {
      if (!ownerLoaded || !workspaceLoaded) return;
      setProjects(sortProjectsNewestFirst([...nextById.values()].filter((project) => project.isArchived === archived)));
      setError(null);
      setLoading(false);
    }

    const ownerQuery = query(collection(db, "projects"), where("ownerId", "==", user.uid));
    const unsubOwner = onSnapshot(
      ownerQuery,
      (snapshot) => {
        snapshot.docs.map(normalizeProject).forEach((project) => nextById.set(project.id, project));
        ownerLoaded = true;
        publish();
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );

    let unsubWorkspace: () => void = () => {};
    if (profile?.activeWorkspaceId) {
      const workspaceQuery = query(collection(db, "projects"), where("workspaceId", "==", profile.activeWorkspaceId));
      unsubWorkspace = onSnapshot(
        workspaceQuery,
        (snapshot) => {
          snapshot.docs.map(normalizeProject).forEach((project) => nextById.set(project.id, project));
          workspaceLoaded = true;
          publish();
        },
        (snapshotError) => {
          setError(mapFirebaseError(snapshotError));
          setLoading(false);
        }
      );
    }

    return () => {
      unsubOwner();
      unsubWorkspace();
    };
  }, [archived, db, profile?.activeWorkspaceId, user]);

  if (!user) {
    return { projects: [], loading: false, error: null };
  }

  if (!db) {
    return { projects: [], loading: false, error: "Firebase is not configured yet." };
  }

  return { projects, loading, error };
}

export function useProject(projectId: string) {
  const { user, profile } = useAuth();
  const db = getFirebaseDb();
  const [project, setProject] = useState<LaunchProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db) {
      return;
    }

    return onSnapshot(
      doc(db, "projects", projectId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setProject(null);
          setError(null);
          setLoading(false);
          return;
        }

        const nextProject = normalizeProject({
          id: snapshot.id,
          data: () => snapshot.data()
        });

        if (nextProject.ownerId !== user.uid && nextProject.workspaceId !== profile?.activeWorkspaceId) {
          setProject(null);
        } else {
          setProject(nextProject);
        }

        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setProject(null);
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, profile?.activeWorkspaceId, projectId, user]);

  if (!user) {
    return { project: null, loading: false, error: null };
  }

  if (!db) {
    return { project: null, loading: false, error: "Firebase is not configured yet." };
  }

  return { project, loading, error };
}
