"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, HelpCircle, Menu, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PlanBadge } from "@/components/billing/plan-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { getEffectivePlan } from "@/lib/billing/plans";
import { routes } from "@/lib/constants";
import { dashboardNav, dashboardUtilityLinks } from "@/lib/navigation";
import { UserMenu } from "./user-menu";

export function Topbar({
  title,
  onMenuClick
}: {
  title: string;
  onMenuClick: () => void;
}) {
  const { profile } = useAuth();
  const router = useRouter();
  const effectivePlan = getEffectivePlan(profile);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const commands = useMemo(
    () => [
      { label: "Create project", href: routes.newProject, keywords: "new project launch setup" },
      { label: "Dashboard overview", href: routes.dashboard, keywords: "home overview stats" },
      ...dashboardNav.map((item) => ({
        label: item.label,
        href: item.href,
        keywords: `${item.label} dashboard module`.toLowerCase()
      })),
      ...dashboardUtilityLinks.map((item) => ({
        label: item.label,
        href: item.href,
        keywords: `${item.label} guide onboarding beta`.toLowerCase()
      })),
      { label: "Contact support", href: routes.contact, keywords: "support help billing feedback" }
    ],
    []
  );

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];

    return commands
      .filter((command) => {
        const haystack = `${command.label} ${command.href} ${command.keywords}`.toLowerCase();
        return haystack.includes(normalized);
      })
      .slice(0, 4);
  }, [commands, query]);
  const firstCommandMatch = filteredCommands[0] || null;

  function clearSearch() {
    setQuery("");
  }

  function runCommand(href: string) {
    clearSearch();
    router.push(href);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }

      if (event.key === "Escape") {
        clearSearch();
        searchInputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[rgba(248,243,233,0.82)] px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={buttonVariants({ variant: "secondary", size: "icon", className: "lg:hidden" })}
          onClick={onMenuClick}
          aria-label="Open dashboard menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Dashboard</p>
          <h1 className="truncate font-display text-3xl font-semibold leading-tight text-[var(--foreground)]">
            {title}
          </h1>
        </div>
        <div className="relative hidden min-w-72 md:block">
          <div className="premium-focus flex h-11 items-center gap-3 rounded-full border border-[var(--border)] bg-white/55 px-4 text-sm text-[var(--muted)] transition focus-within:bg-white/82 focus-within:text-[var(--foreground)] hover:bg-white/82">
            <Search className="h-4 w-4" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && firstCommandMatch) {
                  event.preventDefault();
                  searchInputRef.current?.blur();
                  runCommand(firstCommandMatch.href);
                }
              }}
              placeholder="Search or open command"
              aria-label="Search dashboard commands"
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]"
            />
            <span className="rounded-full border border-[var(--border)] bg-[rgba(255,248,236,0.72)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
              {firstCommandMatch ? "Enter" : "Ctrl K"}
            </span>
          </div>
          {query.trim() ? (
            <div className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-50 overflow-hidden rounded-[1.1rem] border border-[var(--border)] bg-[rgba(255,248,236,0.98)] p-1.5 shadow-[0_18px_50px_rgba(42,33,22,0.14)]">
              {filteredCommands.length ? (
                filteredCommands.map((command, index) => (
                  <button
                    key={`${command.href}-${command.label}`}
                    type="button"
                    onClick={() => {
                      searchInputRef.current?.blur();
                      runCommand(command.href);
                    }}
                    className="premium-focus flex w-full items-center justify-between gap-3 rounded-[0.9rem] px-3 py-2 text-left text-sm transition hover:bg-[rgba(236,215,163,0.26)]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-[var(--foreground)]">{command.label}</span>
                      <span className="block truncate text-xs text-[var(--muted)]">{command.href}</span>
                    </span>
                    {index === 0 ? (
                      <span className="shrink-0 rounded-full border border-[rgba(185,155,85,0.28)] bg-[rgba(236,215,163,0.28)] px-2 py-0.5 text-[11px] font-semibold text-[var(--gold-deep)]">
                        Enter
                      </span>
                    ) : null}
                  </button>
                ))
              ) : (
                <div className="rounded-[0.9rem] px-3 py-2 text-sm text-[var(--muted)]">
                  No match. Try project, caption, audit, billing, or help.
                </div>
              )}
            </div>
          ) : null}
        </div>
        <Link href={routes.newProject} className={buttonVariants({ variant: "primary", className: "hidden sm:inline-flex" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create project
        </Link>
        <Link href={routes.help} className={buttonVariants({ variant: "secondary", size: "icon" })} aria-label="Open LaunchForge help">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div className="hidden md:block">
          <PlanBadge plan={effectivePlan} status={profile?.planStatus} />
        </div>
        <button
          type="button"
          className={buttonVariants({ variant: "secondary", size: "icon" })}
          aria-label="Notifications placeholder"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </button>
        <UserMenu />
      </div>
    </header>
  );
}
