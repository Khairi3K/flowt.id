import type { Metadata } from "next";
import { SharedPreview } from "@/features/shared/shared-preview";

export const metadata: Metadata = { title: "Tampilan bersama" };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedPreview token={token} />;
}
