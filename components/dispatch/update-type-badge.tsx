import { Badge } from "@/components/ui/badge";
import type { DispatchUpdateType } from "@/lib/dispatch/types";

export function UpdateTypeBadge({ type }: { type: DispatchUpdateType }) {
  const warm = type === "Launch" || type === "Version Release" || type === "Milestone";
  return <Badge variant={warm ? "gold" : "soft"}>{type}</Badge>;
}
