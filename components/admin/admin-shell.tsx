"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  FileClock,
  Home,
  LifeBuoy,
  MessageSquare,
  LockKeyhole,
  LayoutTemplate,
  ReceiptText,
  Settings,
  ShieldCheck,
  Users,
  FolderKanban,
  RadioTower
} from "lucide-react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { useAuth } from "@/components/providers/auth-provider";
import { BrandMark } from "@/components/shared/brand-mark";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const adminNav = [
  { label: "Overview", href: "/admin", icon: Home },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Billing Events", href: "/admin/billing-events", icon: ReceiptText },
  { label: "Usage", href: "/admin/usage", icon: BarChart3 },
  { label: "Templates", href: "/admin/templates", icon: LayoutTemplate },
  { label: "Public Pages", href: "/admin/public-pages", icon: RadioTower },
  { label: "Support", href: "/admin/support", icon: LifeBuoy },
  { label: "Beta Feedback", href: "/admin/feedback", icon: MessageSquare },
  { label: "Admin Logs", href: "/admin/logs", icon: FileClock },
  { label: "Settings", href: "/admin/settings", icon: Settings }
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();

  return (
    <AdminGuard>
      <div className="min-h-screen bg-[linear-gradient(135deg,#f7f1e6_0%,#fff8ec_48%,#f3ebdd_100%)] text-[var(--foreground)]">
        <div className="mx-auto flex max-w-[96rem] flex-col gap-5 p-4 lg:flex-row lg:p-6">
          <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-72">
            <div className="flex h-full flex-col rounded-[2rem] border border-[var(--border)] bg-[rgba(255,248,236,0.88)] p-4 text-[var(--foreground)] shadow-[0_24px_70px_rgba(42,33,22,0.11)] backdrop-blur">
              <Link href="/admin" className="rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4 shadow-[0_14px_35px_rgba(42,33,22,0.05)] transition hover:bg-white/78">
                <BrandMark className="h-12 w-12" />
                <span className="mt-4 block font-display text-3xl font-semibold text-[var(--foreground)]">Admin Panel</span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">MH Horizon Ops</span>
              </Link>
              <nav className="mt-5 grid gap-1">
                {adminNav.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "premium-focus flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                        active
                          ? "border border-[rgba(185,155,85,0.28)] bg-[var(--gold-soft)] text-[#11100d] shadow-[0_12px_28px_rgba(155,113,48,0.14)]"
                          : "text-[var(--muted)] hover:bg-[rgba(236,215,163,0.22)] hover:text-[var(--foreground)]"
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-auto rounded-[1.4rem] border border-[var(--border)] bg-white/58 p-4 shadow-[0_14px_35px_rgba(42,33,22,0.05)]">
                <Badge variant="gold">{profile?.role || "admin"}</Badge>
                <p className="mt-3 break-all text-sm font-semibold text-[var(--foreground)]">{profile?.email}</p>
                <Link href="/dashboard" className={buttonVariants({ variant: "secondary", size: "sm", className: "mt-4 w-full" })}>
                  Back to dashboard
                </Link>
              </div>
            </div>
          </aside>
          <main className="min-w-0 flex-1">
            <header className="mb-5 rounded-[2rem] border border-[var(--border)] bg-[rgba(255,248,236,0.82)] p-5 shadow-[0_20px_70px_rgba(42,33,22,0.06)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold-deep)]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Secure operations
                  </p>
                  <h1 className="mt-2 font-display text-4xl font-semibold">LaunchForge Admin</h1>
                </div>
                <Badge variant="soft" className="w-fit">
                  <LockKeyhole className="mr-1 h-3 w-3" aria-hidden="true" />
                  Server-verified writes
                </Badge>
              </div>
            </header>
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
