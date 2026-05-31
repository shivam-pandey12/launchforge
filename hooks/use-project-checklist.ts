"use client";

import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useMemo, useState, useEffect } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { createChecklistForProject, normalizeChecklistItem, toggleChecklistItem } from "@/lib/checklists/firestore";
import { calculateChecklistStats, getCategoryProgress, getTopRecommendedFixes } from "@/lib/checklists/scoring";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import type { ChecklistItem } from "@/lib/checklists/types";
import type { LaunchProject } from "@/types/project";

export function useProjectChecklist(project: LaunchProject | null) {
  const { user } = useAuth();
  const db = getFirebaseDb();
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db || !project) {
      return;
    }

    const checklistQuery = query(
      collection(db, "projects", project.id, "checklistItems"),
      orderBy("order", "asc")
    );

    return onSnapshot(
      checklistQuery,
      (snapshot) => {
        setItems(snapshot.docs.map(normalizeChecklistItem));
        setError(null);
        setLoading(false);
      },
      (snapshotError) => {
        setError(mapFirebaseError(snapshotError));
        setLoading(false);
      }
    );
  }, [db, project, user]);

  const stats = useMemo(() => calculateChecklistStats(items), [items]);
  const categoryProgress = useMemo(() => getCategoryProgress(items), [items]);
  const criticalMissing = useMemo(
    () => items.filter((item) => item.critical && !item.completed).slice(0, 5),
    [items]
  );
  const recommendedFixes = useMemo(() => getTopRecommendedFixes(items), [items]);

  async function generateChecklist() {
    if (!project) return;
    setGenerating(true);
    setError(null);

    try {
      await createChecklistForProject(project);
    } catch (generationError) {
      setError(mapFirebaseError(generationError));
    } finally {
      setGenerating(false);
    }
  }

  async function toggleItem(item: ChecklistItem, completed: boolean) {
    if (!project) return;
    setBusyItemId(item.id);
    setError(null);

    try {
      await toggleChecklistItem(project.id, item.id, completed, items);
    } catch (toggleError) {
      setError(mapFirebaseError(toggleError));
    } finally {
      setBusyItemId(null);
    }
  }

  if (!user) {
    return {
      items: [],
      loading: false,
      error: null,
      stats: calculateChecklistStats([]),
      categoryProgress: [],
      criticalMissing: [],
      recommendedFixes: [],
      generating,
      busyItemId,
      generateChecklist,
      toggleItem
    };
  }

  if (!db) {
    return {
      items: [],
      loading: false,
      error: "Firebase is not configured yet.",
      stats: calculateChecklistStats([]),
      categoryProgress: [],
      criticalMissing: [],
      recommendedFixes: [],
      generating,
      busyItemId,
      generateChecklist,
      toggleItem
    };
  }

  return {
    items,
    loading,
    error,
    stats,
    categoryProgress,
    criticalMissing,
    recommendedFixes,
    generating,
    busyItemId,
    generateChecklist,
    toggleItem
  };
}
