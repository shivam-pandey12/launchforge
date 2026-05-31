"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createSupportMessage } from "@/lib/admin/firestore";
import { mapFirebaseError } from "@/lib/firebase/errors";

const categories = ["Product support", "Billing", "Bug report", "Business inquiry", "Feedback"];
const supportCooldownMs = 30_000;

export function ContactForm() {
  const { user, profile } = useAuth();
  const [values, setValues] = useState({
    name: profile?.name || "",
    email: profile?.email || "",
    category: "Product support",
    subject: "",
    message: "",
    website: ""
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const cooldownKey = `launchforge_support_${values.email.trim().toLowerCase()}`;
      const lastSent = Number(window.localStorage.getItem(cooldownKey) || 0);
      if (lastSent && Date.now() - lastSent < supportCooldownMs) {
        throw new Error("Please wait a moment before sending another support message.");
      }

      if (!values.name.trim() || !values.email.trim() || !values.message.trim()) {
        throw new Error("Please add your name, email, and message.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        throw new Error("Please enter a valid email address.");
      }
      if (values.message.trim().length > 4000) {
        throw new Error("Please keep the message under 4000 characters.");
      }

      await createSupportMessage({
        ...values,
        userId: user?.uid || ""
      });
      window.localStorage.setItem(cooldownKey, String(Date.now()));
      setValues({
        name: profile?.name || "",
        email: profile?.email || "",
        category: "Product support",
        subject: "",
        message: "",
        website: ""
      });
      setMessage({ type: "success", text: "Message sent. MH Horizon can now review it from the admin support desk." });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : mapFirebaseError(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="glass-panel rounded-[2rem] p-6 sm:p-8" onSubmit={handleSubmit}>
      <div className="mb-6">
        <h2 className="font-display text-4xl font-semibold text-[var(--foreground)]">Contact form</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Send product support, billing, bug report, business, or feedback messages directly to the LaunchForge admin support desk.
        </p>
      </div>
      {message ? <Alert variant={message.type} className="mb-5">{message.text}</Alert> : null}
      <div className="hidden">
        <Label htmlFor="website">Website</Label>
        <Input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => update("website", event.target.value)} />
      </div>
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" placeholder="Your name" autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <Select id="category" name="category" value={values.category} onChange={(event) => update("category", event.target.value)}>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="subject">Subject</Label>
          <Input id="subject" name="subject" placeholder="Short subject" value={values.subject} onChange={(event) => update("subject", event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="message">Message</Label>
          <Textarea id="message" name="message" placeholder="Tell us about the launch or issue." value={values.message} onChange={(event) => update("message", event.target.value)} />
        </div>
        <Button type="submit" variant="primary" size="lg" disabled={busy}>
          {busy ? "Sending..." : "Send message"}
        </Button>
      </div>
    </form>
  );
}
