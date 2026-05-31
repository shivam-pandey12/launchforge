import type { Metadata } from "next";
import { InvitePageClient } from "@/components/collaboration/invite-page-client";

export const metadata: Metadata = {
  title: "Workspace Invitation",
  robots: {
    index: false,
    follow: false
  }
};

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <InvitePageClient token={token} />;
}
