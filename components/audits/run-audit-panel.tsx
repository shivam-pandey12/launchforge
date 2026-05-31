"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Globe2, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuditRunResponse } from "@/lib/audits/types";
import type { LaunchProject } from "@/types/project";

export function RunAuditPanel({
  project,
  running,
  runMessage,
  onRun
}: {
  project: LaunchProject;
  running: boolean;
  runMessage: string | null;
  onRun: (websiteUrl: string) => Promise<AuditRunResponse | null>;
}) {
  const [websiteUrl, setWebsiteUrl] = useState(project.latestAuditUrl || project.websiteUrl || "");
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocalError(null);

    try {
      await onRun(websiteUrl);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "The audit could not run.");
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
          <Globe2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
            Run Auto Website Audit
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Checks public HTML launch signals only. It does not scan private app state or complete manual Launch Radar tasks.
          </p>
        </div>
      </div>

      <form className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={handleSubmit}>
        <div className="grid gap-2">
          <Label htmlFor="audit-url">Website URL</Label>
          <Input
            id="audit-url"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            placeholder="https://example.com"
          />
        </div>
        <Button type="submit" className="self-end" disabled={running}>
          {running ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {running ? "Scanning..." : "Run audit"}
        </Button>
      </form>

      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/48 p-4 text-sm leading-6 text-[var(--muted)]">
        <p className="font-semibold text-[var(--foreground)]">What this audit can verify</p>
        <p className="mt-1">
          LaunchForge checks public HTML, metadata, redirects, common legal paths, robots/sitemap files, image alt coverage, and a small internal-link sample. It cannot log into private apps, execute JavaScript, confirm payments, or complete Launch Radar tasks.
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--gold-deep)]">
          If an audit fails, check the exact URL, remove redirects to private/internal hosts, then retry. Unsafe or invalid URLs do not consume audit quota.
        </p>
      </div>
      {runMessage ? <Alert className="mt-4">{runMessage}</Alert> : null}
      {localError ? (
        <Alert variant={localError.includes("server is not configured") ? "warning" : "error"} className="mt-4">
          {localError}
          {localError.includes("server is not configured") ? (
            <span className="mt-2 block text-sm">Audit server status: Firebase Admin configuration needs attention in Admin Settings.</span>
          ) : null}
        </Alert>
      ) : null}
    </Card>
  );
}
