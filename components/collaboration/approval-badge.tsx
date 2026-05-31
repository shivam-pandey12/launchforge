import { Badge } from "@/components/ui/badge";
import type { ApprovalStatus } from "@/lib/collaboration/types";

export function ApprovalBadge({ status }: { status: ApprovalStatus | string }) {
  const variant = status === "approved" ? "gold" : status === "pending" ? "soft" : "outline";
  return <Badge variant={variant}>{status.replace("_", " ")}</Badge>;
}
