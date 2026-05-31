import { Badge } from "@/components/ui/badge";

export function PublicPageBadge({
  isPublic,
  disabledByAdmin
}: {
  isPublic?: boolean;
  disabledByAdmin?: boolean;
}) {
  if (disabledByAdmin) return <Badge variant="outline">Disabled</Badge>;
  return <Badge variant={isPublic ? "gold" : "outline"}>{isPublic ? "Public" : "Private"}</Badge>;
}
