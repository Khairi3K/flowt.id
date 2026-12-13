import { BusinessFeaturePage } from "@/features/business/components/business-feature-page";

export default async function BusinessRoutePage({ params }: { params: Promise<{ bizId: string; slug: string[] }> }) {
  const { bizId, slug } = await params;
  return <BusinessFeaturePage workspaceId={bizId} slug={slug} />;
}
