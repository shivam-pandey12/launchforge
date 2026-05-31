import { AdminSupportDetailPage } from "@/components/admin/admin-pages";

export default async function AdminSupportDetailRoute({ params }: { params: Promise<{ messageId: string }> }) {
  const { messageId } = await params;
  return <AdminSupportDetailPage messageId={messageId} />;
}
