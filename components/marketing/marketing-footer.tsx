import Link from "next/link";
import { BrandMark } from "@/components/shared/brand-mark";
import { brand } from "@/lib/constants";
import { footerLinks } from "@/lib/navigation";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[rgba(255,250,241,0.6)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11" />
            <div>
              <p className="font-display text-2xl font-semibold text-[var(--foreground)]">
                {brand.name} by {brand.parent}
              </p>
              <p className="mt-1 max-w-xl text-sm leading-6 text-[var(--muted)]">
                LaunchForge {brand.version}: prepare, package, publish, and track product launches with checklists, audits, creative assets, captions, Dispatch pages, and lightweight analytics from one clean workspace.
              </p>
            </div>
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Copyright {new Date().getFullYear()} MH Horizon. All rights reserved.
          </p>
        </div>
        <nav className="flex flex-wrap gap-3" aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="premium-focus rounded-full border border-[var(--border)] bg-white/45 px-4 py-2 text-sm font-semibold text-[var(--muted)] transition hover:bg-white/75 hover:text-[var(--foreground)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
