import type { Metadata } from "next";
import { AuthRedirect } from "@/components/auth/auth-redirect";
import { LoginForm } from "@/components/auth/login-form";
import { AuthCard } from "@/components/shared/auth-card";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to LaunchForge to manage projects, Launch Radar checklists, and readiness reports."
};

export default function LoginPage() {
  return (
    <AuthRedirect>
      <AuthCard
        title="Welcome back"
        description="Login with Firebase Auth to access your LaunchForge dashboard and projects."
      >
        <LoginForm />
      </AuthCard>
    </AuthRedirect>
  );
}
