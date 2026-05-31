import type { Metadata } from "next";
import { PublicReviewClient } from "@/components/collaboration/public-review-client";

export const metadata: Metadata = {
  title: "Client Review",
  robots: {
    index: false,
    follow: false
  }
};

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <PublicReviewClient token={token} />;
}
