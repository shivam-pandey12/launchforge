import type { Metadata } from "next";
import { AuthRedirect } from "@/components/auth/auth-redirect";
import { SignupForm } from "@/components/auth/signup-form";
import { AuthCard } from "@/components/shared/auth-card";

export const metadata: Metadata = {
  title: "Signup",
  description: "Create a LaunchForge account to manage launch projects and readiness reports."
};

export default function SignupPage() {
  return (
    <AuthRedirect>
      <AuthCard
        title="Create your launch workspace"
        description="Create a real Firebase account and start managing launch projects in Firestore."
      >
        <SignupForm />
      </AuthCard>
    </AuthRedirect>
  );
}
