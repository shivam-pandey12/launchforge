"use client";

import Link from "next/link";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useBrandVaultProfiles } from "@/hooks/use-brand-vault-profiles";
import { useProjectCaptionSummaries } from "@/hooks/use-caption-summaries";
import { useDispatchSummaries } from "@/hooks/use-dispatch-summaries";
import { useLaunchDesignSummaries } from "@/hooks/use-launch-design-summaries";
import { useUserProjects } from "@/hooks/use-projects";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { routes } from "@/lib/constants";
import { onboardingSteps, preferredUseCases } from "@/lib/onboarding";
import { buildSetupItems } from "./getting-started-card";
import type { PreferredUseCase } from "@/types/user";

function stepHref(index: number, firstProjectId?: string) {
  if (!firstProjectId) {
    if (index <= 2) return routes.newProject;
    return routes.projects;
  }

  const projectBase = `/dashboard/projects/${firstProjectId}`;
  const routesByStep = [
    routes.onboarding,
    routes.onboarding,
    routes.newProject,
    `${projectBase}/settings`,
    `${projectBase}/launch-radar`,
    `${projectBase}/brand-vault`,
    `${projectBase}/audit`,
    `${projectBase}/captions`,
    `${projectBase}/launch-studio`,
    `${projectBase}/dispatch`,
    `${projectBase}/health`
  ];

  return routesByStep[index] || routes.dashboard;
}

export function OnboardingClient() {
  const { user, profile, refreshProfile } = useAuth();
  const { projects, loading } = useUserProjects();
  const { profiles: brandProfiles } = useBrandVaultProfiles(projects);
  const { summaries: captionSummaries } = useProjectCaptionSummaries(projects);
  const { summaries: designSummaries } = useLaunchDesignSummaries(projects);
  const { summaries: dispatchSummaries } = useDispatchSummaries(projects);
  const router = useRouter();
  const [selectedUseCase, setSelectedUseCase] = useState<PreferredUseCase | "">(profile?.preferredUseCase || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const activeStep = Math.min(profile?.onboardingStep || 0, onboardingSteps.length - 1);
  const firstProject = projects[0];
  const setupItems = useMemo(
    () => buildSetupItems({ projects, brandProfiles, captionSummaries, designSummaries, dispatchSummaries, profile }),
    [brandProfiles, captionSummaries, designSummaries, dispatchSummaries, profile, projects]
  );
  const setupDone = setupItems.filter((item) => item.done).length;

  async function updateProfile(payload: Record<string, unknown>) {
    if (!user) return;
    const db = getFirebaseDb();
    if (!db) throw new Error("Firebase is not configured yet.");
    await updateDoc(doc(db, "users", user.uid), {
      ...payload,
      updatedAt: serverTimestamp()
    });
    await refreshProfile();
  }

  async function saveUseCase() {
    if (!selectedUseCase) {
      setMessage({ type: "error", text: "Choose the launch use case closest to your current project." });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await updateProfile({ preferredUseCase: selectedUseCase, onboardingStep: Math.max(activeStep, 2), betaWelcomeSeen: true });
      setMessage({ type: "success", text: "Use case saved. You can create your project or start with the demo." });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not save onboarding progress." });
    } finally {
      setBusy(false);
    }
  }

  async function createDemoProject() {
    if (!user) return;
    setBusy(true);
    setMessage(null);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/demo-project/create", {
        method: "POST",
        headers: { authorization: `Bearer ${token}` }
      });
      const data = (await response.json()) as { ok?: boolean; projectId?: string; error?: string };
      if (!response.ok || !data.ok || !data.projectId) {
        throw new Error(data.error || "Could not create demo project.");
      }
      await refreshProfile();
      router.push(`/dashboard/projects/${data.projectId}/overview`);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not create demo project." });
    } finally {
      setBusy(false);
    }
  }

  async function skipForNow() {
    setBusy(true);
    setMessage(null);
    try {
      await updateProfile({ betaWelcomeSeen: true });
      setMessage({ type: "success", text: "No problem. The setup guide will stay available from the dashboard." });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not update onboarding." });
    } finally {
      setBusy(false);
    }
  }

  async function finishOnboarding() {
    setBusy(true);
    setMessage(null);
    try {
      await updateProfile({
        onboardingCompleted: true,
        onboardingStep: onboardingSteps.length - 1,
        onboardingCompletedAt: serverTimestamp(),
        betaWelcomeSeen: true
      });
      setMessage({ type: "success", text: "Onboarding complete. Launch Health is now your main beta guide." });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Could not complete onboarding." });
    } finally {
      setBusy(false);
    }
  }

  const currentStep = onboardingSteps[activeStep];
  const CurrentIcon = currentStep.icon;

  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-[var(--border)] bg-[rgba(255,248,236,0.9)] p-6 shadow-[0_24px_80px_rgba(42,33,22,0.08)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Badge variant="gold">LaunchForge Beta onboarding</Badge>
            <h1 className="mt-4 max-w-4xl font-display text-5xl font-semibold leading-tight text-[var(--foreground)]">
              Build your first launch workflow without guessing the next step.
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted)]">
              LaunchForge Beta helps you prepare, package, publish, and track product launches. It gives guidance, not a guarantee of launch success.
            </p>
          </div>
          <div className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Setup progress</p>
            <p className="mt-2 font-display text-4xl font-semibold text-[var(--foreground)]">{setupDone}/{setupItems.length}</p>
          </div>
        </div>
        {message ? <Alert variant={message.type} className="mt-5">{message.text}</Alert> : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.32)] text-[var(--gold-deep)]">
              <CurrentIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Step {activeStep + 1} of {onboardingSteps.length}</p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-[var(--foreground)]">{currentStep.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{currentStep.description}</p>
            </div>
          </div>

          {activeStep <= 1 ? (
            <div className="mt-6 grid gap-3">
              <Label htmlFor="preferred-use-case">Preferred launch use case</Label>
              <Select id="preferred-use-case" value={selectedUseCase} onChange={(event) => setSelectedUseCase(event.target.value as PreferredUseCase)}>
                <option value="">Choose a use case</option>
                {preferredUseCases.map((item) => <option key={item}>{item}</option>)}
              </Select>
              <Button onClick={saveUseCase} disabled={busy}>
                {busy ? "Saving..." : "Save use case"}
              </Button>
            </div>
          ) : activeStep === 2 ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={createDemoProject} disabled={busy || loading}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {profile?.demoProjectCreated ? "Open demo project" : "Create demo project"}
              </Button>
              <Link href={routes.newProject} className={buttonVariants({ variant: "secondary" })}>Create real project</Link>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={stepHref(activeStep, firstProject?.id)} className={buttonVariants({ variant: "primary" })}>
                {currentStep.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Button variant="secondary" onClick={finishOnboarding} disabled={busy}>
                I&apos;ll explore myself
              </Button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
            <Button variant="ghost" onClick={skipForNow} disabled={busy}>Skip for now</Button>
            <Link href={routes.dashboard} className={buttonVariants({ variant: "secondary" })}>Back to dashboard</Link>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">Beta setup checklist</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Only real project data marks these complete.</p>
          <div className="mt-5 grid gap-3">
            {setupItems.map((item) => (
              <Link key={item.key} href={item.href} className="premium-focus flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white/48 p-4 transition hover:bg-white/75">
                <span className="font-semibold text-[var(--foreground)]">{item.label}</span>
                {item.done ? <CheckCircle2 className="h-5 w-5 text-[var(--gold-deep)]" aria-hidden="true" /> : <Badge variant="outline">Next</Badge>}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
