import { PublicLaunchClient } from "@/components/public-launch/public-launch-client";
import { buildLaunchPageMetadata } from "@/lib/public-pages/metadata";

export async function generateMetadata({ params }: { params: Promise<{ publicSlug: string }> }) {
  const { publicSlug } = await params;
  return buildLaunchPageMetadata(publicSlug);
}

export default async function PublicLaunchPage({
  params
}: {
  params: Promise<{ publicSlug: string }>;
}) {
  const { publicSlug } = await params;
  return <PublicLaunchClient publicSlug={publicSlug} />;
}
