import { Badge } from "@/components/ui/badge";
import type { AuditLevel, AuditStatus } from "@/lib/audits/types";

export function AuditLevelBadge({ level }: { level: AuditLevel }) {
  const variant = level === "Excellent" || level === "Strong" ? "gold" : level === "Poor" ? "dark" : "soft";
  return <Badge variant={variant}>{level}</Badge>;
}

export function AuditStatusBadge({ status }: { status: AuditStatus | "" }) {
  if (!status) return <Badge variant="outline">Not audited</Badge>;
  return <Badge variant={status === "Completed" ? "gold" : status === "Running" ? "soft" : "dark"}>{status}</Badge>;
}
