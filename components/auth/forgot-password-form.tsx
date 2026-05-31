"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/components/providers/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/lib/constants";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validation";

export function ForgotPasswordForm() {
  const { resetPassword, isConfigured, configMessage } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  async function onSubmit(values: ResetPasswordValues) {
    setFormError(null);
    setSuccess(null);

    try {
      await resetPassword(values.email);
      setSuccess("Password reset email sent. Check your inbox for the Firebase reset link.");
    } catch (error) {
      setFormError(mapFirebaseError(error));
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
      {!isConfigured && configMessage ? <Alert variant="warning">{configMessage}</Alert> : null}
      {success ? <Alert variant="success">{success}</Alert> : null}
      {formError ? <Alert variant="error">{formError}</Alert> : null}
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
        {errors.email?.message ? (
          <p className="text-xs font-medium text-[var(--danger)]">{errors.email.message}</p>
        ) : null}
      </div>
      <Button type="submit" variant="dark" size="lg" disabled={!isConfigured || isSubmitting}>
        {isSubmitting ? "Sending reset..." : "Send reset link"}
      </Button>
      <Link href={routes.login} className="premium-focus rounded-full text-center text-sm font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
        Back to login
      </Link>
    </form>
  );
}
