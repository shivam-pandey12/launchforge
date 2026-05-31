import { PublicUpdatesClient } from "@/components/public-launch/public-updates-client";
import { buildUpdatesMetadata } from "@/lib/public-pages/metadata";

export async function generateMetadata({ params }: { params: Promise<{ publicSlug: string }> }) {
  const { publicSlug } = await params;
  return buildUpdatesMetadata(publicSlug);
}

export default async function PublicUpdatesPage({
  params
}: {
  params: Promise<{ publicSlug: string }>;
}) {
  const { publicSlug } = await params;
  return <PublicUpdatesClient publicSlug={publicSlug} />;
}
