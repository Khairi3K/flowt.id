import { SharedPreview } from "@/features/shared/shared-preview";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedPreview token={token} />;
}
