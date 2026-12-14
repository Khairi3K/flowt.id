import { BusinessFeaturePage } from "@/features/business/components/business-feature-page";

export default async function BusinessRoutePage({ params, searchParams }: { params: Promise<{ bizId: string; slug: string[] }>; searchParams: Promise<{ create?: string | string[] }> }) {
  const [{ bizId, slug }, query] = await Promise.all([params, searchParams]);
  return <BusinessFeaturePage workspaceId={bizId} slug={slug} createInitial={query.create === "1"} />;
}
