import { Badge } from "@/components/ui/badge";
import type { DispatchStatus } from "@/lib/dispatch/types";

export function DispatchStatusBadge({ status }: { status: DispatchStatus }) {
  if (status === "Published") return <Badge variant="gold">Published</Badge>;
  if (status === "Archived") return <Badge variant="outline">Archived</Badge>;
  return <Badge variant="soft">Draft</Badge>;
}
