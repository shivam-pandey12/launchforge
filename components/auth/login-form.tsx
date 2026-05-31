"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { routes } from "@/lib/constants";
import { loginSchema, type LoginValues } from "@/lib/validation";

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs font-medium text-[var(--danger)]">{message}</p> : null;
}

function safeNextPath() {
  if (typeof window === "undefined") return routes.dashboard;
  const next = new URLSearchParams(window.location.search).get("next");
  return next?.startsWith("/") ? next : routes.dashboard;
}

export function LoginForm() {
  const { signIn, signInWithGoogle, isConfigured, configMessage } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false
    }
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);

    try {
      await signIn(values);
      router.replace(safeNextPath());
    } catch (error) {
      setFormError(mapFirebaseError(error));
    }
  }

  async function handleGoogleLogin() {
    setFormError(null);
    setGoogleBusy(true);

    try {
      await signInWithGoogle();
      router.replace(routes.dashboard);
    } catch (error) {
      setFormError(mapFirebaseError(error));
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
      {!isConfigured && configMessage ? <Alert variant="warning">{configMessage}</Alert> : null}
      {formError ? <Alert variant="error">{formError}</Alert> : null}
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" placeholder="Enter password" autoComplete="current-password" {...register("password")} />
        <FieldError message={errors.password?.message} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <Checkbox {...register("remember")} />
          Remember me
        </label>
        <Link href={routes.forgotPassword} className="premium-focus rounded-full text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
          Forgot password?
        </Link>
      </div>
      <p className="-mt-2 text-xs leading-5 text-[var(--muted)]">
        Remember me is visual-only in Phase 2; Firebase session persistence stays on its default behavior.
      </p>
      <Button type="submit" variant="dark" size="lg" disabled={!isConfigured || isSubmitting}>
        {isSubmitting ? "Logging in..." : "Login"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={handleGoogleLogin}
        disabled={!isConfigured || googleBusy || isSubmitting}
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        {googleBusy ? "Opening Google..." : "Continue with Google"}
      </Button>
      <p className="text-center text-sm text-[var(--muted)]">
        New to LaunchForge?{" "}
        <Link href={routes.signup} className="font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
