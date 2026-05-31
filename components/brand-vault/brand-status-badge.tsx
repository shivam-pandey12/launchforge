import { Badge } from "@/components/ui/badge";
import type { BrandVaultProfile } from "@/lib/brand-vault/types";

export function getBrandStatus(profile: BrandVaultProfile | null | undefined) {
  if (!profile) return "No brand profile";
  if (profile.completionScore >= 56) return "Brand configured";
  return "Brand incomplete";
}

export function BrandStatusBadge({ profile }: { profile?: BrandVaultProfile | null }) {
  const status = getBrandStatus(profile);

  return (
    <Badge variant={status === "Brand configured" ? "gold" : status === "Brand incomplete" ? "soft" : "outline"}>
      {status}
    </Badge>
  );
}

