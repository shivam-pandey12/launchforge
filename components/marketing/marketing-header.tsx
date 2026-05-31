"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { MarketingAuthActions } from "@/components/marketing/auth-aware-actions";
import { BrandMark } from "@/components/shared/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { brand, routes } from "@/lib/constants";
import { marketingNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function Wordmark() {
  return (
    <Link href={routes.home} className="premium-focus flex items-center gap-3 rounded-full">
      <BrandMark className="h-11 w-11" />
      <span>
        <span className="block font-display text-2xl font-semibold leading-none text-[var(--foreground)]">
          {brand.name}
        </span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          by {brand.parent}
        </span>
      </span>
    </Link>
  );
}

export function MarketingHeader({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6 lg:px-8", className)}>
      <div className="glass-panel mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full px-4 shadow-[0_18px_70px_rgba(42,33,22,0.09)]">
        <Wordmark />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="premium-focus rounded-full px-4 py-2 text-sm font-semibold text-[var(--muted)] transition hover:bg-[rgba(236,215,163,0.28)] hover:text-[#161412]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <MarketingAuthActions />
        <button
          type="button"
          className={buttonVariants({ variant: "secondary", size: "icon", className: "lg:hidden" })}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass-panel mx-auto mt-3 max-w-7xl rounded-[1.5rem] border border-[rgba(216,203,179,0.7)] bg-[rgba(255,248,236,0.94)] p-3 shadow-[0_24px_80px_rgba(42,33,22,0.12)] lg:hidden"
          >
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {marketingNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="premium-focus rounded-2xl px-4 py-3 text-sm font-semibold text-[var(--muted)] transition hover:bg-[rgba(236,215,163,0.28)] hover:text-[#161412]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-3">
              <MarketingAuthActions mobile onNavigate={() => setOpen(false)} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
