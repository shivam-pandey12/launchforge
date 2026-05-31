import { getEffectivePlan, getUpgradeMessage } from "@/lib/billing/plans";
import type { PlanId } from "@/lib/billing/types";
import type { UserProfile } from "@/types/user";
import type { TemplateMetadata, TemplatePlan } from "./types";

const rank: Record<TemplatePlan, number> = {
  free: 0,
  pro: 1,
  studio: 2
};

export function canPlanUseTemplate(plan: PlanId, required: TemplatePlan) {
  return rank[plan] >= rank[required];
}

export function canUseTemplate(template: Pick<TemplateMetadata, "planRequired">, profile: UserProfile | null | undefined) {
  return canPlanUseTemplate(getEffectivePlan(profile), template.planRequired);
}

export function getLockedTemplateMessage(template: Pick<TemplateMetadata, "title" | "planRequired">) {
  if (template.planRequired === "studio") return `${template.title} is a Studio template. Upgrade to Studio to save, export, or publish with it.`;
  if (template.planRequired === "pro") return `${template.title} is a Pro template. Upgrade to Pro to save, export, or publish with it.`;
  return getUpgradeMessage("use_premium_template");
}

export function planLabel(plan: TemplatePlan) {
  if (plan === "studio") return "Studio";
  if (plan === "pro") return "Pro";
  return "Free";
}
