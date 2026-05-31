import type { User } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/firestore";
import { missingFirebaseConfigError } from "@/lib/firebase/errors";
import { getDefaultEntitlements } from "@/lib/billing/plans";
import { planIds, planStatuses, type PlanId, type PlanStatus } from "@/lib/billing/types";
import type { AccountStatus, PreferredUseCase, UserProfile, UserRole } from "@/types/user";

function timestampOrNull(value: unknown) {
  return value instanceof Timestamp ? value : null;
}

function safePlan(value: unknown): PlanId {
  return planIds.includes(value as PlanId) ? (value as PlanId) : "free";
}

function safePlanStatus(value: unknown): PlanStatus {
  return planStatuses.includes(value as PlanStatus) ? (value as PlanStatus) : "free";
}

function safeRole(value: unknown): UserRole {
  return value === "owner" || value === "admin" ? value : "user";
}

function safeAccountStatus(value: unknown): AccountStatus {
  return value === "restricted" || value === "suspended" ? value : "active";
}

function safePreferredUseCase(value: unknown): PreferredUseCase | "" {
  const options: PreferredUseCase[] = [
    "SaaS/Product Launch",
    "Website Launch",
    "Game Launch",
    "Tool Launch",
    "Portfolio Launch",
    "Client/Agency Launch",
    "Other"
  ];
  return options.includes(value as PreferredUseCase) ? (value as PreferredUseCase) : "";
}

export function normalizeUserProfile(data: DocumentData): UserProfile {
  const plan = safePlan(data.plan);
  return {
    uid: String(data.uid || ""),
    name: String(data.name || "LaunchForge User"),
    email: String(data.email || ""),
    photoURL: typeof data.photoURL === "string" ? data.photoURL : null,
    provider: String(data.provider || "password"),
    plan,
    planStatus: safePlanStatus(data.planStatus || (plan === "free" ? "free" : "expired")),
    planStartedAt: timestampOrNull(data.planStartedAt),
    planExpiresAt: timestampOrNull(data.planExpiresAt),
    billingCustomerEmail: String(data.billingCustomerEmail || ""),
    billingUpdatedAt: timestampOrNull(data.billingUpdatedAt),
    razorpayCustomerId: String(data.razorpayCustomerId || ""),
    subscriptionId: String(data.subscriptionId || ""),
    subscriptionProvider: String(data.subscriptionProvider || ""),
    entitlements: {
      ...getDefaultEntitlements(plan),
      ...(typeof data.entitlements === "object" && data.entitlements !== null ? data.entitlements : {})
    },
    role: safeRole(data.role),
    accountStatus: safeAccountStatus(data.accountStatus),
    adminNotes: String(data.adminNotes || ""),
    lastAdminActionAt: timestampOrNull(data.lastAdminActionAt),
    lastAdminActionBy: String(data.lastAdminActionBy || ""),
    createdAt: timestampOrNull(data.createdAt),
    updatedAt: timestampOrNull(data.updatedAt),
    onboardingCompleted: Boolean(data.onboardingCompleted),
    onboardingStep: Math.max(0, Math.min(10, Number(data.onboardingStep || 0))),
    onboardingCompletedAt: timestampOrNull(data.onboardingCompletedAt),
    betaWelcomeSeen: Boolean(data.betaWelcomeSeen),
    demoProjectCreated: Boolean(data.demoProjectCreated),
    preferredUseCase: safePreferredUseCase(data.preferredUseCase),
    defaultWorkspaceId: String(data.defaultWorkspaceId || ""),
    activeWorkspaceId: String(data.activeWorkspaceId || data.defaultWorkspaceId || ""),
    workspaceIds: Array.isArray(data.workspaceIds) ? data.workspaceIds.map(String).slice(0, 50) : [],
    teamOnboardingCompleted: Boolean(data.teamOnboardingCompleted),
    projectCount: Number(data.projectCount || 0),
    posterExportCount: Number(data.posterExportCount || 0),
    captionCount: Number(data.captionCount || 0)
  };
}

export async function ensureUserProfile(
  user: User,
  overrides: { name?: string; provider?: string } = {}
) {
  const db = getFirebaseDb();
  if (!db) {
    throw missingFirebaseConfigError();
  }

  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);
  const name =
    overrides.name ||
    user.displayName ||
    user.email?.split("@")[0] ||
    "LaunchForge User";
  const provider =
    overrides.provider ||
    user.providerData[0]?.providerId ||
    (user.email ? "password" : "unknown");

  if (!snapshot.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      name,
      email: user.email || "",
      photoURL: user.photoURL || null,
      provider,
      plan: "free",
      planStatus: "free",
      planStartedAt: null,
      planExpiresAt: null,
      billingCustomerEmail: "",
      billingUpdatedAt: null,
      razorpayCustomerId: "",
      subscriptionId: "",
      subscriptionProvider: "",
      entitlements: getDefaultEntitlements("free"),
      role: "user",
      accountStatus: "active",
      adminNotes: "",
      lastAdminActionAt: null,
      lastAdminActionBy: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      onboardingCompleted: false,
      onboardingStep: 0,
      onboardingCompletedAt: null,
      betaWelcomeSeen: false,
      demoProjectCreated: false,
      preferredUseCase: "",
      defaultWorkspaceId: "",
      activeWorkspaceId: "",
      workspaceIds: [],
      teamOnboardingCompleted: false,
      projectCount: 0,
      posterExportCount: 0,
      captionCount: 0
    });
  } else {
    const data = snapshot.data();
    const updates: Record<string, unknown> = {
      updatedAt: serverTimestamp()
    };

    if (!data.name) updates.name = name;
    if (!data.email) updates.email = user.email || "";
    if (!data.photoURL && user.photoURL) updates.photoURL = user.photoURL;
    if (!data.provider) updates.provider = provider;
    if (!data.plan) updates.plan = "free";
    if (!data.planStatus) updates.planStatus = "free";
    if (!data.entitlements) updates.entitlements = getDefaultEntitlements("free");
    if (!("planStartedAt" in data)) updates.planStartedAt = null;
    if (!("planExpiresAt" in data)) updates.planExpiresAt = null;
    if (!("billingCustomerEmail" in data)) updates.billingCustomerEmail = "";
    if (!("billingUpdatedAt" in data)) updates.billingUpdatedAt = null;
    if (!("razorpayCustomerId" in data)) updates.razorpayCustomerId = "";
    if (!("subscriptionId" in data)) updates.subscriptionId = "";
    if (!("subscriptionProvider" in data)) updates.subscriptionProvider = "";
    if (!data.role) updates.role = "user";
    if (!data.accountStatus) updates.accountStatus = "active";
    if (!("adminNotes" in data)) updates.adminNotes = "";
    if (!("lastAdminActionAt" in data)) updates.lastAdminActionAt = null;
    if (!("lastAdminActionBy" in data)) updates.lastAdminActionBy = "";
    if (typeof data.onboardingCompleted !== "boolean") updates.onboardingCompleted = false;
    if (typeof data.onboardingStep !== "number") updates.onboardingStep = 0;
    if (!("onboardingCompletedAt" in data)) updates.onboardingCompletedAt = null;
    if (typeof data.betaWelcomeSeen !== "boolean") updates.betaWelcomeSeen = false;
    if (typeof data.demoProjectCreated !== "boolean") updates.demoProjectCreated = false;
    if (!("preferredUseCase" in data)) updates.preferredUseCase = "";
    if (!("defaultWorkspaceId" in data)) updates.defaultWorkspaceId = "";
    if (!("activeWorkspaceId" in data)) updates.activeWorkspaceId = data.defaultWorkspaceId || "";
    if (!Array.isArray(data.workspaceIds)) updates.workspaceIds = [];
    if (typeof data.teamOnboardingCompleted !== "boolean") updates.teamOnboardingCompleted = false;
    if (typeof data.projectCount !== "number") updates.projectCount = 0;
    if (typeof data.posterExportCount !== "number") updates.posterExportCount = 0;
    if (typeof data.captionCount !== "number") updates.captionCount = 0;

    await updateDoc(ref, updates);
  }

  const refreshed = await getDoc(ref);
  return normalizeUserProfile(refreshed.data() || {});
}
