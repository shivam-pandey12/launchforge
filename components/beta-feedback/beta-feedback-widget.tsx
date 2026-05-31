"use client";

import { usePathname } from "next/navigation";
import { MessageSquare, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createBetaFeedback } from "@/lib/beta-feedback/firestore";
import { betaFeedbackCategories, betaFeedbackModules, type BetaFeedbackCategory, type BetaFeedbackModule } from "@/lib/beta-feedback/types";
import { cn } from "@/lib/utils";

function userAgentCategory() {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent.toLowerCase();
  if (/mobile|iphone|android/.test(ua)) return "mobile";
  if (/ipad|tablet/.test(ua)) return "tablet";
  return "desktop";
}

export function BetaFeedbackWidget() {
  const { user, profile } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.location.hash === "#beta-feedback");
  const [category, setCategory] = useState<BetaFeedbackCategory>("Confusing UX");
  const [module, setModule] = useState<BetaFeedbackModule>("Dashboard");
  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleHashChange = () => {
      if (window.location.hash === "#beta-feedback") {
        setOpen(true);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  async function submit() {
    if (!user) {
      setStatus({ type: "error", text: "Please login before sending beta feedback." });
      return;
    }
    if (message.trim().length < 8) {
      setStatus({ type: "error", text: "Please add a little more detail so the beta note is useful." });
      return;
    }

    setBusy(true);
    setStatus(null);
    try {
      await createBetaFeedback({
        userId: user.uid,
        email: profile?.email || user.email || "",
        name: profile?.name || user.displayName || "LaunchForge user",
        category,
        module,
        rating: rating ? Number(rating) : null,
        message,
        pagePath: pathname,
        userAgentCategory: userAgentCategory()
      });
      setMessage("");
      setRating("");
      setStatus({ type: "success", text: "Thanks. Your beta feedback was sent to the LaunchForge admin inbox." });
    } catch (error) {
      setStatus({ type: "error", text: error instanceof Error ? error.message : "Could not send beta feedback." });
    } finally {
      setBusy(false);
    }
  }

  if (!user) return null;

  return (
    <div id="beta-feedback" className="fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3">
      {open ? (
        <div className="w-[min(27rem,calc(100vw-2rem))] rounded-[1.5rem] border border-[var(--border)] bg-[rgba(255,248,236,0.96)] p-4 shadow-[0_24px_80px_rgba(42,33,22,0.16)] backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold-deep)]">Beta feedback</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--foreground)]">Tell us what felt rough</h2>
            </div>
            <button
              type="button"
              className={buttonVariants({ variant: "secondary", size: "icon" })}
              onClick={() => setOpen(false)}
              aria-label="Close beta feedback"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {status ? <Alert variant={status.type} className="mt-4">{status.text}</Alert> : null}
          <div className="mt-4 grid gap-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="feedback-category">Category</Label>
                <Select id="feedback-category" value={category} onChange={(event) => setCategory(event.target.value as BetaFeedbackCategory)}>
                  {betaFeedbackCategories.map((item) => <option key={item}>{item}</option>)}
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="feedback-module">Module</Label>
                <Select id="feedback-module" value={module} onChange={(event) => setModule(event.target.value as BetaFeedbackModule)}>
                  {betaFeedbackModules.map((item) => <option key={item}>{item}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="feedback-rating">Rating</Label>
              <Select id="feedback-rating" value={rating} onChange={(event) => setRating(event.target.value)}>
                <option value="">No rating</option>
                <option value="5">5 - Clear and polished</option>
                <option value="4">4 - Good, needs polish</option>
                <option value="3">3 - Useful but confusing</option>
                <option value="2">2 - Hard to use</option>
                <option value="1">1 - Blocked</option>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="feedback-message">Message</Label>
              <Textarea
                id="feedback-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="What were you trying to do, and what got in the way?"
                rows={5}
              />
              <p className="text-xs text-[var(--muted)]">Current page included: {pathname}</p>
            </div>
            <Button type="button" onClick={submit} disabled={busy}>
              {busy ? "Sending..." : "Send beta feedback"}
            </Button>
          </div>
        </div>
      ) : null}
      <button
        type="button"
        className={cn(buttonVariants({ variant: "primary", size: "lg" }), "shadow-[0_18px_50px_rgba(155,113,48,0.24)]")}
        onClick={() => setOpen((value) => !value)}
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        Send beta feedback
      </button>
    </div>
  );
}
