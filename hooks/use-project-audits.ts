"use client";

import { collection, onSnapshot } from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { runAuditRequest } from "@/lib/audits/api";
import { normalizeWebsiteAudit } from "@/lib/audits/firestore";
import type { WebsiteAudit } from "@/lib/audits/types";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { LaunchProject } from "@/types/project";

export function sortAuditsNewestFirst(audits: WebsiteAudit[]) {
  return [...audits].sort((a, b) => {
    const aTime = (a.startedAt || a.createdAt || a.updatedAt)?.toDate().getTime() || 0;
    const bTime = (b.startedAt || b.createdAt || b.updatedAt)?.toDate().getTime() || 0;
    return bTime - aTime;
  });
}

export function useProjectAudits(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [audits, setAudits] = useState<WebsiteAudit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [runMessage, setRunMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db || !project) return;

    return onSnapshot(
      collection(db, "projects", project.id, "audits"),
      (snapshot) => {
        const nextAudits = snapshot.docs
          .map(normalizeWebsiteAudit)
          .filter((audit) => audit.ownerId === user.uid);
        setAudits(sortAuditsNewestFirst(nextAudits));
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, project, user]);

  const latestAudit = useMemo(() => audits[0] || null, [audits]);

  const runAudit = useCallback(
    async (websiteUrl: string) => {
      if (!user || !project) return null;

      setRunning(true);
      setRunMessage(null);
      setError(null);

      try {
        const idToken = await user.getIdToken();
        const response = await runAuditRequest({
          projectId: project.id,
          websiteUrl,
          idToken
        });

        if (response.status === "Failed") {
          setRunMessage(response.errorMessage || "The audit finished with a safe failure state.");
        } else {
          setRunMessage("Website audit completed.");
        }

        return response;
      } catch (nextError) {
        const message = mapFirebaseError(nextError);
        throw new Error(message);
      } finally {
        setRunning(false);
      }
    },
    [project, user]
  );

  if (!user) {
    return { audits: [], latestAudit: null, loading: false, error: null, running: false, runMessage: null, runAudit };
  }

  if (!db) {
    return {
      audits: [],
      latestAudit: null,
      loading: false,
      error: "Firebase is not configured yet.",
      running: false,
      runMessage: null,
      runAudit
    };
  }

  if (!project) {
    return { audits: [], latestAudit: null, loading: false, error: null, running: false, runMessage: null, runAudit };
  }

  return { audits, latestAudit, loading, error, running, runMessage, runAudit };
}
