import { Badge } from "@/components/ui/badge";
import type { WorkspaceRole } from "@/lib/collaboration/types";

export function RoleBadge({ role }: { role: WorkspaceRole | string }) {
  const variant = role === "owner" || role === "admin" ? "gold" : role === "editor" ? "soft" : "outline";
  return <Badge variant={variant}>{role}</Badge>;
}
