import { PublicPostClient } from "@/components/public-launch/public-post-client";
import { buildPostMetadata } from "@/lib/public-pages/metadata";

export async function generateMetadata({
  params
}: {
  params: Promise<{ publicSlug: string; postSlug: string }>;
}) {
  const { publicSlug, postSlug } = await params;
  return buildPostMetadata(publicSlug, postSlug);
}

export default async function PublicPostPage({
  params
}: {
  params: Promise<{ publicSlug: string; postSlug: string }>;
}) {
  const { publicSlug, postSlug } = await params;
  return <PublicPostClient publicSlug={publicSlug} postSlug={postSlug} />;
}
