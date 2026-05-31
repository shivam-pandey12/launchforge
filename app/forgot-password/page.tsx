import type { Metadata } from "next";
import { AuthRedirect } from "@/components/auth/auth-redirect";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { AuthCard } from "@/components/shared/auth-card";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your LaunchForge account password."
};

export default function ForgotPasswordPage() {
  return (
    <AuthRedirect>
      <AuthCard
        title="Reset your password"
        description="Enter your email address and Firebase will send a reset link if the account exists."
      >
        <ForgotPasswordForm />
      </AuthCard>
    </AuthRedirect>
  );
}
