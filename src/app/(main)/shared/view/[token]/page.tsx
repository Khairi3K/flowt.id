
import { localizedText } from "@/i18n/inline";import type { Metadata } from "next";
import { SharedPreview } from "@/features/shared/shared-preview";

export const metadata: Metadata = { title: localizedText("Tampilan bersama"), robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <SharedPreview token={token} />;
}
