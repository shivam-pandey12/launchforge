import type { Timestamp } from "firebase/firestore";
import type { Entitlements, PlanId, PlanStatus } from "@/lib/billing/types";

export type UserRole = "user" | "admin" | "owner";
export type AccountStatus = "active" | "restricted" | "suspended";
export type UserPlan = PlanId;
export type PreferredUseCase =
  | "SaaS/Product Launch"
  | "Website Launch"
  | "Game Launch"
  | "Tool Launch"
  | "Portfolio Launch"
  | "Client/Agency Launch"
  | "Other";

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  provider: string;
  plan: UserPlan;
  planStatus: PlanStatus;
  planStartedAt: Timestamp | null;
  planExpiresAt: Timestamp | null;
  billingCustomerEmail: string;
  billingUpdatedAt: Timestamp | null;
  razorpayCustomerId: string;
  subscriptionId: string;
  subscriptionProvider: string;
  entitlements: Entitlements;
  role: UserRole;
  accountStatus: AccountStatus;
  adminNotes: string;
  lastAdminActionAt: Timestamp | null;
  lastAdminActionBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  onboardingCompleted: boolean;
  onboardingStep: number;
  onboardingCompletedAt: Timestamp | null;
  betaWelcomeSeen: boolean;
  demoProjectCreated: boolean;
  preferredUseCase: PreferredUseCase | "";
  defaultWorkspaceId: string;
  activeWorkspaceId: string;
  workspaceIds: string[];
  teamOnboardingCompleted: boolean;
  projectCount: number;
  posterExportCount: number;
  captionCount: number;
};
