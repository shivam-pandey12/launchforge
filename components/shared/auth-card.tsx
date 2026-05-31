import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { routes } from "@/lib/constants";

export function AuthCard({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href={routes.home}
        className="premium-focus inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-[var(--muted)] transition hover:bg-white/50 hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to LaunchForge
      </Link>
      <section className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="hidden rounded-[2rem] border border-[rgba(185,155,85,0.26)] bg-[rgba(255,248,236,0.92)] p-8 text-[var(--foreground)] shadow-[0_28px_90px_rgba(42,33,22,0.1)] lg:block">
          <p className="text-sm uppercase tracking-[0.14em] text-[var(--gold-deep)]">LaunchForge by MH Horizon</p>
          <h1 className="mt-8 font-display text-6xl font-semibold leading-[0.95] text-[var(--foreground)]">
            Don&apos;t just ship it. Launch it properly.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-[var(--muted)]">
            Firebase Auth is now wired for LaunchForge accounts, with project data ready to live safely in Firestore.
          </p>
          <div className="mt-10 grid gap-3">
            {["Launch checklist", "Caption templates", "Dispatch pages"].map((item) => (
              <div key={item} className="rounded-2xl border border-[var(--border)] bg-white/58 px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="glass-panel mx-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
              Premium launch workspace
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
