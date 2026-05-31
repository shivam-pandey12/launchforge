"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("LaunchForge global error", {
      message: error.message,
      digest: error.digest
    });
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen bg-[#f7f1e6] px-5 py-10 text-[#11100d]">
          <section className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center">
            <div className="w-full rounded-[2rem] border border-[#d8cbb3] bg-[rgba(255,248,236,0.9)] p-6 shadow-[0_24px_70px_rgba(42,33,22,0.10)] sm:p-10">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.26)] bg-[rgba(236,215,163,0.24)] text-[#8f7137]">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#8f7137]">Application recovery</p>
              <h1 className="mt-2 font-serif text-4xl font-semibold">LaunchForge hit a safe error boundary.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6f685f]">
                No private diagnostics are exposed here. Try reloading, or return to the home page and reopen your workspace.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button onClick={reset}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Try again
                </Button>
                <Link href="/" className={buttonVariants({ variant: "secondary" })}>
                  Back home
                </Link>
              </div>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
