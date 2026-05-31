import type { Timestamp } from "firebase/firestore";

export const planIds = ["free", "pro", "studio"] as const;
export const planStatuses = ["free", "active", "expired", "cancelled", "payment_pending", "payment_failed"] as const;
export const paymentStatuses = ["created", "paid", "failed", "refunded", "cancelled"] as const;

export type PlanId = (typeof planIds)[number];
export type PlanStatus = (typeof planStatuses)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];

export type FeatureKey =
  | "create_project"
  | "enable_public_page"
  | "save_caption"
  | "save_launch_design"
  | "export_png"
  | "run_audit"
  | "invite_team_member"
  | "create_review_link"
  | "client_approval"
  | "use_premium_template"
  | "remove_branding"
  | "advanced_reports"
  | "advanced_health";

export type Entitlements = {
  maxProjects: number;
  maxPublicPages: number;
  maxCaptions: number;
  maxLaunchDesigns: number;
  monthlyPngExports: number;
  monthlyAudits: number;
  maxWorkspaceMembers: number;
  maxClientReviewLinks: number;
  teamModeEnabled: boolean;
  clientApprovalsEnabled: boolean;
  premiumTemplates: boolean;
  removeBranding: boolean;
  advancedReports: boolean;
  advancedLaunchHealth: boolean;
};

export type BillingPlan = {
  id: PlanId;
  name: string;
  priceLabel: string;
  amountPaise: number;
  currency: "INR";
  description: string;
  highlighted?: boolean;
  entitlements: Entitlements;
  features: string[];
};

export type UsageSnapshot = {
  userId: string;
  monthKey: string;
  pngExportsUsed: number;
  auditsUsed: number;
  captionsCreated: number;
  designsCreated: number;
  projectsCreated: number;
  publicPagesEnabled: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type PaymentRecord = {
  id: string;
  userId: string;
  provider: "razorpay";
  plan: PlanId;
  amount: number;
  currency: "INR";
  status: PaymentStatus;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  razorpaySubscriptionId: string;
  receipt: string;
  createdAt: Timestamp | null;
  verifiedAt: Timestamp | null;
  rawEventType: string;
  failureReason: string;
};

export type BillingCheckoutResult = {
  orderId: string;
  amount: number;
  currency: "INR";
  keyId: string;
  plan: Exclude<PlanId, "free">;
  name: string;
  description: string;
};
