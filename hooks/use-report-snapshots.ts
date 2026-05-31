"use client";

import { useEffect, useState } from "react";
import { subscribeReportSnapshots } from "@/lib/reports/snapshots";
import type { ReportSnapshot } from "@/lib/reports/types";

export function useReportSnapshots(projectId: string) {
  const [snapshots, setSnapshots] = useState<ReportSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeReportSnapshots({
      projectId,
      onNext: (nextSnapshots) => {
        setSnapshots(nextSnapshots);
        setLoading(false);
      },
      onError: (message) => {
        setError(message);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [projectId]);

  return { snapshots, loading, error };
}
