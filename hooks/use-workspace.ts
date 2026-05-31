"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { ensureDefaultWorkspace } from "@/lib/collaboration/api";
import {
  normalizeInvitation,
  normalizeWorkspace,
  subscribeWorkspaceInvitations,
  subscribeWorkspaceMembers,
  subscribeWorkspaceReviews
} from "@/lib/collaboration/firestore";
import type { ClientReviewLink, Workspace, WorkspaceInvitation, WorkspaceMember } from "@/lib/collaboration/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";

export function useWorkspace() {
  const { user, profile, refreshProfile } = useAuth();
  const db = getFirebaseDb();
  const profileWorkspaceId = profile?.activeWorkspaceId || profile?.defaultWorkspaceId || "";
  const [ensuredWorkspaceId, setEnsuredWorkspaceId] = useState("");
  const workspaceId = profileWorkspaceId || ensuredWorkspaceId;
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [reviewLinks, setReviewLinks] = useState<ClientReviewLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }
    if (workspaceId || !profile) return;
    let cancelled = false;
    ensureDefaultWorkspace(user)
      .then(async (result) => {
        if (cancelled) return;
        setEnsuredWorkspaceId(result.workspaceId);
        await refreshProfile();
      })
      .catch((nextError) => {
        if (!cancelled) setError(mapFirebaseError(nextError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile, refreshProfile, user, workspaceId]);

  useEffect(() => {
    if (!db || !workspaceId) {
      return;
    }
    return onSnapshot(
      doc(db, "workspaces", workspaceId),
      (snapshot) => {
        setWorkspace(snapshot.exists() ? normalizeWorkspace({ id: snapshot.id, data: () => snapshot.data() }) : null);
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    return subscribeWorkspaceMembers(workspaceId, setMembers, setError);
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    return subscribeWorkspaceInvitations(workspaceId, setInvitations, setError);
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    return subscribeWorkspaceReviews(workspaceId, setReviewLinks, setError);
  }, [workspaceId]);

  const currentMember = useMemo(() => members.find((member) => member.userId === user?.uid && member.status === "active") || null, [members, user?.uid]);

  if (!user) return { workspaceId: "", workspace: null, members: [], invitations: [], reviewLinks: [], currentMember: null, loading: false, error: null };
  if (!db) return { workspaceId: "", workspace: null, members: [], invitations: [], reviewLinks: [], currentMember: null, loading: false, error: "Firebase is not configured yet." };

  return { workspaceId, workspace, members, invitations, reviewLinks, currentMember, loading, error };
}

export function useInvitation(token: string) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [invitation, setInvitation] = useState<WorkspaceInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }
    if (!db || !token) {
      return;
    }
    return onSnapshot(
      doc(db, "workspaceInvitations", token),
      (snapshot) => {
        setInvitation(snapshot.exists() ? normalizeInvitation({ id: snapshot.id, data: () => snapshot.data() }) : null);
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, token, user]);

  if (!user) return { invitation: null, loading: false, error: null };
  if (!db) return { invitation: null, loading: false, error: "Firebase is not configured yet." };

  return { invitation, loading, error };
}
