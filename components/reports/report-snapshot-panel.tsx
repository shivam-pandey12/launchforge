"use client";

import { Camera, History, Save } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useReportSnapshots } from "@/hooks/use-report-snapshots";
import { formatFirestoreDate } from "@/lib/date";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { saveReportSnapshot } from "@/lib/reports/snapshots";
import type { LaunchReadinessReport, ReportSnapshot } from "@/lib/reports/types";
import type { LaunchProject } from "@/types/project";

function signedDelta(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}

function DeltaPill({ label, value }: { label: string; value: number }) {
  const improved = value > 0;
  const worse = value < 0;

  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${
      improved
        ? "border-[rgba(111,124,68,0.25)] bg-[rgba(111,124,68,0.12)] text-[#4f5f2e]"
        : worse
          ? "border-[rgba(185,130,48,0.26)] bg-[rgba(236,187,102,0.14)] text-[#7a5620]"
          : "border-[var(--border)] bg-white/56 text-[var(--muted)]"
    }`}>
      {label}: {signedDelta(value)}
    </span>
  );
}

function SnapshotCard({ snapshot }: { snapshot: ReportSnapshot }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white/48 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge variant="gold">{snapshot.overallScore}/100</Badge>
          <Badge variant="soft">{snapshot.riskLevel}</Badge>
        </div>
        <span className="text-xs font-semibold text-[var(--muted)]">
          {formatFirestoreDate(snapshot.createdAt, "just now")}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">{snapshot.summary}</p>
      <div className="mt-3 grid gap-2 text-xs text-[var(--muted)] sm:grid-cols-2">
        <span>Critical blockers: {snapshot.criticalMissingCount}</span>
        <span>Required: {snapshot.requiredCompletionScore}%</span>
        <span>Strongest: {snapshot.strongestCategory || "Not enough data"}</span>
        <span>Weakest: {snapshot.weakestCategory || "Not enough data"}</span>
        <span>Audit: {snapshot.auditStatus || "Not run"} {snapshot.auditScore ? `(${snapshot.auditScore}/100)` : ""}</span>
        <span>Top action: {snapshot.topActionTitle || "None"}</span>
      </div>
    </div>
  );
}

export function ReportSnapshotPanel({
  project,
  report
}: {
  project: LaunchProject;
  report: LaunchReadinessReport;
}) {
  const { user } = useAuth();
  const { snapshots, loading, error } = useReportSnapshots(project.id);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const latest = snapshots[0];
  const previous = snapshots[1];

  async function handleSaveSnapshot() {
    if (!user) {
      setMessage({ type: "error", text: "Please refresh your session before saving a report snapshot." });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      await saveReportSnapshot({ project, report, createdBy: user.uid });
      setMessage({ type: "success", text: "Report snapshot saved to private history." });
    } catch (snapshotError) {
      setMessage({ type: "error", text: mapFirebaseError(snapshotError) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="report-print-card p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Camera className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" />
            <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Report snapshots</h2>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
            Save a private checkpoint before major launch changes. Snapshots preserve score, risk, blockers, strongest/weakest categories, top action, and audit summary.
          </p>
        </div>
        <Button type="button" onClick={handleSaveSnapshot} disabled={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save snapshot"}
        </Button>
      </div>

      {message ? <div className="mt-4"><Alert variant={message.type}>{message.text}</Alert></div> : null}
      {error ? <div className="mt-4"><Alert variant="error">{error}</Alert></div> : null}

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[rgba(255,248,236,0.72)] p-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--gold-deep)]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--foreground)]">Latest comparison</p>
          </div>
          {latest && previous ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <DeltaPill label="Score" value={latest.overallScore - previous.overallScore} />
              <DeltaPill label="Required" value={latest.requiredCompletionScore - previous.requiredCompletionScore} />
              <DeltaPill label="Blockers" value={previous.criticalMissingCount - latest.criticalMissingCount} />
              <DeltaPill label="Audit" value={latest.auditScore - previous.auditScore} />
            </div>
          ) : latest ? (
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              One snapshot saved. Save another after launch changes to compare progress.
            </p>
          ) : (
            <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
              No snapshots yet. Save the current report to start history.
            </p>
          )}
        </div>

        <div className="grid gap-3">
          {loading ? (
            <p className="rounded-2xl border border-[var(--border)] bg-white/45 p-4 text-sm text-[var(--muted)]">
              Loading snapshot history...
            </p>
          ) : snapshots.length ? (
            snapshots.map((snapshot) => <SnapshotCard key={snapshot.id} snapshot={snapshot} />)
          ) : (
            <p className="rounded-2xl border border-dashed border-[var(--border)] bg-white/35 p-4 text-sm text-[var(--muted)]">
              Snapshot history is empty.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
