import { BusinessHome } from "@/features/business/components/business-home";

export default async function BusinessHomePage({ params }: { params: Promise<{ bizId: string }> }) {
  const { bizId } = await params;
  return <BusinessHome workspaceId={bizId} />;
}
