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
import { routes } from "@/lib/constants";
import { mapFirebaseError } from "@/lib/firebase/errors";
import { signupSchema, type SignupValues } from "@/lib/validation";

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs font-medium text-[var(--danger)]">{message}</p> : null;
}

export function SignupForm() {
  const { signUp, signInWithGoogle, isConfigured, configMessage } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false
    }
  });

  async function onSubmit(values: SignupValues) {
    setFormError(null);

    try {
      await signUp(values);
      router.replace(routes.onboarding);
    } catch (error) {
      setFormError(mapFirebaseError(error));
    }
  }

  async function handleGoogleSignup() {
    setFormError(null);
    setGoogleBusy(true);

    try {
      await signInWithGoogle();
      router.replace(routes.onboarding);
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
        <Label htmlFor="name">Name</Label>
        <Input id="name" placeholder="Your name" autoComplete="name" {...register("name")} />
        <FieldError message={errors.name?.message} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" placeholder="Create password" autoComplete="new-password" {...register("password")} />
        <FieldError message={errors.password?.message} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirm-password">Confirm password</Label>
        <Input id="confirm-password" type="password" placeholder="Confirm password" autoComplete="new-password" {...register("confirmPassword")} />
        <FieldError message={errors.confirmPassword?.message} />
      </div>
      <label className="flex items-start gap-2 text-sm leading-6 text-[var(--muted)]">
        <Checkbox className="mt-1" {...register("terms")} />
        <span>
          I agree to the{" "}
          <Link href={routes.terms} className="font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href={routes.privacy} className="font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      <FieldError message={errors.terms?.message} />
      <Button type="submit" variant="dark" size="lg" disabled={!isConfigured || isSubmitting}>
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={handleGoogleSignup}
        disabled={!isConfigured || googleBusy || isSubmitting}
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        {googleBusy ? "Opening Google..." : "Sign up with Google"}
      </Button>
      <p className="text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href={routes.login} className="font-semibold text-[var(--gold-deep)] underline-offset-4 hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
