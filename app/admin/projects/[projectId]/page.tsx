import { AdminProjectDetailPage } from "@/components/admin/admin-pages";

export default async function AdminProjectDetailRoute({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <AdminProjectDetailPage projectId={projectId} />;
}
