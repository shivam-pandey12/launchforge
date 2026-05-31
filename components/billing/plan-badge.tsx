import { Badge } from "@/components/ui/badge";
import { getPlanConfig } from "@/lib/billing/plans";
import type { PlanId, PlanStatus } from "@/lib/billing/types";

export function PlanBadge({
  plan = "free",
  status
}: {
  plan?: PlanId;
  status?: PlanStatus;
}) {
  const planConfig = getPlanConfig(plan);
  return (
    <Badge variant={plan === "free" ? "soft" : "gold"}>
      {planConfig.name}{status && status !== "active" && status !== "free" ? ` · ${status.replace("_", " ")}` : ""}
    </Badge>
  );
}
