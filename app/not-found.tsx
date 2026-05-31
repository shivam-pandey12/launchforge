import Link from "next/link";
import { Compass } from "lucide-react";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/lib/constants";

export default function NotFound() {
  return (
    <>
      <MarketingHeader />
      <main className="grid min-h-screen place-items-center px-4 py-32 text-center sm:px-6 lg:px-8">
        <section className="glass-panel max-w-2xl rounded-[2rem] p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--midnight)] text-[var(--gold-soft)]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">404</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-[var(--foreground)]">
            This launch path is not ready yet.
          </h1>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
            The page you requested does not exist in the current LaunchForge workspace.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={routes.home} className={buttonVariants({ variant: "dark", size: "lg" })}>
              Go home
            </Link>
            <Link href={routes.dashboard} className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Open dashboard
            </Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
