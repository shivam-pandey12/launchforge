import { Badge } from "@/components/ui/badge";
import type { LaunchHealthLevel, LaunchHealthRisk } from "@/lib/launch-health/types";

export function HealthLevelBadge({ level }: { level: LaunchHealthLevel }) {
  const variant = level === "Launch System Strong" || level === "Launch Ready" ? "gold" : level === "Fragile Launch" ? "dark" : "soft";
  return <Badge variant={variant}>{level}</Badge>;
}

export function HealthRiskBadge({ risk }: { risk: LaunchHealthRisk }) {
  const variant = risk === "Strong Position" || risk === "Low Risk" ? "gold" : risk === "Critical Risk" || risk === "High Risk" ? "dark" : "soft";
  return <Badge variant={variant}>{risk}</Badge>;
}
