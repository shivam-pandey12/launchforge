"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";
import { useState } from "react";
import { PlanBadge } from "@/components/billing/plan-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { BrandMark } from "@/components/shared/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { getEffectivePlan } from "@/lib/billing/plans";
import { brand, routes } from "@/lib/constants";
import { dashboardNav, dashboardUtilityLinks } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar({
  onNavigate,
  className
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, profile } = useAuth();
  const effectivePlan = getEffectivePlan(profile);
  const billingCta = effectivePlan === "studio" ? "Manage billing" : "Upgrade";
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    onNavigate?.();
    router.replace("/login");
  }

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-[var(--border)] bg-[rgba(255,248,236,0.96)] text-[var(--foreground)] shadow-[18px_0_70px_rgba(42,33,22,0.07)] backdrop-blur-xl",
        className
      )}
    >
      <Link
        href={routes.dashboard}
        onClick={onNavigate}
        className="premium-focus mx-4 mt-4 flex items-center gap-3 rounded-[1.2rem] border border-[var(--border)] bg-white/62 p-3 shadow-[0_14px_40px_rgba(42,33,22,0.06)]"
      >
        <BrandMark className="h-11 w-11" />
        <span>
          <span className="block font-display text-2xl font-semibold leading-none text-[var(--foreground)]">{brand.name}</span>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">
            by {brand.parent}
          </span>
        </span>
      </Link>
      <nav className="subtle-scrollbar mt-5 flex-1 overflow-y-auto px-3" aria-label="Dashboard navigation">
        <div className="grid gap-1">
          {dashboardNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === routes.dashboard
                ? pathname === item.href
                : item.href === routes.brandVault
                  ? pathname.startsWith(item.href) || pathname.includes("/brand-vault")
                  : item.href === routes.captions
                  ? pathname.startsWith(item.href) || pathname.includes("/captions")
                  : item.href === routes.launchStudio
                    ? pathname.startsWith(item.href) || pathname.includes("/launch-studio")
                    : item.href === routes.launchHealth
                      ? pathname.startsWith(item.href) || pathname.includes("/health")
                    : item.href === routes.dispatch
                      ? pathname.startsWith(item.href) || pathname.includes("/dispatch")
                      : item.href === routes.analytics
                        ? pathname.startsWith(item.href) || pathname.includes("/analytics")
                      : item.href === routes.audits
                        ? pathname.startsWith(item.href) || pathname.includes("/audit")
                      : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "premium-focus flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition",
                  active
                    ? "bg-[var(--gold-soft)] text-[var(--midnight)] shadow-[0_14px_32px_rgba(155,113,48,0.16)]"
                    : "text-[var(--muted)] hover:bg-[rgba(236,215,163,0.28)] hover:text-[var(--foreground)]"
                )}
              >
                {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Beta help</p>
          <div className="mt-2 grid gap-1">
            {dashboardUtilityLinks.map((item) => {
              const Icon = item.icon;
              const active = item.href.startsWith("/dashboard") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "premium-focus flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition",
                    active
                      ? "bg-[var(--gold-soft)] text-[var(--midnight)] shadow-[0_14px_32px_rgba(155,113,48,0.16)]"
                      : "text-[var(--muted)] hover:bg-[rgba(236,215,163,0.28)] hover:text-[var(--foreground)]"
                  )}
                >
                  {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      <div className="m-4 rounded-[1.3rem] border border-[var(--border)] bg-white/62 p-4 shadow-[0_16px_50px_rgba(42,33,22,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--gold-deep)]">Current plan</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <PlanBadge plan={effectivePlan} status={profile?.planStatus} />
          <span className="text-xs text-[var(--muted)]">Launch tools</span>
        </div>
        <Link
          href={routes.billing}
          onClick={onNavigate}
          className={buttonVariants({ variant: "primary", size: "sm", className: "mt-4 w-full" })}
        >
          {billingCta}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "mt-2 w-full" })}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
        <p className="mt-4 text-xs leading-5 text-[var(--muted)]">MH Horizon workspace foundation · {brand.version}.</p>
      </div>
    </aside>
  );
}
