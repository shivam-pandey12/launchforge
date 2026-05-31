"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { BetaFeedbackWidget } from "@/components/beta-feedback/beta-feedback-widget";
import { dashboardTitles } from "@/lib/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const title =
    dashboardTitles[pathname] ??
    (pathname.match(/^\/dashboard\/projects\/[^/]+\/health$/)
      ? "Launch Health"
      : pathname.match(/^\/dashboard\/projects\/[^/]+\/activity$/)
      ? "Project Activity"
      : pathname.match(/^\/dashboard\/projects\/[^/]+\/reviews$/)
      ? "Client Reviews"
      : pathname.match(/^\/dashboard\/workspaces\/[^/]+\/settings$/)
      ? "Workspace Settings"
      : pathname.match(/^\/dashboard\/projects\/[^/]+\/launch-radar$/)
      ? "Launch Radar"
      : pathname.match(/^\/dashboard\/projects\/[^/]+\/report$/)
        ? "Launch Report"
          : pathname.match(/^\/dashboard\/projects\/[^/]+\/launch-studio$/)
          ? "Launch Studio"
          : pathname.match(/^\/dashboard\/projects\/[^/]+\/dispatch$/)
            ? "Dispatch"
            : pathname.match(/^\/dashboard\/projects\/[^/]+\/analytics$/)
              ? "Analytics"
              : pathname.match(/^\/dashboard\/projects\/[^/]+\/audit$/)
                ? "Website Audit"
                : pathname.match(/^\/dashboard\/projects\/[^/]+\/brand-vault$/)
                  ? "Brand Vault"
                  : pathname.match(/^\/dashboard\/projects\/[^/]+\/captions$/)
                    ? "Caption Studio"
                    : pathname.match(/^\/dashboard\/projects\/[^/]+\/settings$/)
                      ? "Project Settings"
                      : pathname.match(/^\/dashboard\/projects\/[^/]+\/overview$/)
                        ? "Project Overview"
                        : "LaunchForge");

  return (
    <div className="min-h-screen overflow-x-hidden bg-[rgba(248,243,233,0.9)]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-72">
        <Sidebar />
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close dashboard menu overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/42 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-[min(22rem,88vw)] lg:hidden"
            >
              <Sidebar onNavigate={() => setMobileOpen(false)} />
              <button
                type="button"
                className={buttonVariants({
                  variant: "secondary",
                  size: "icon",
                  className: "absolute right-3 top-3 bg-white/90"
                })}
                onClick={() => setMobileOpen(false)}
                aria-label="Close dashboard menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-72">
        <Topbar title={title} onMenuClick={() => setMobileOpen(true)} />
        <main className="mx-auto min-h-[calc(100vh-5rem)] w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <BetaFeedbackWidget />
      </div>
    </div>
  );
}
