import { Suspense } from "react";
import { AssistantChat } from "@/features/assistant/components/assistant-chat";
export default function AssistantPage() {
  return <Suspense fallback={<main role="status" className="p-4">{localizedText("Memuat Flowt AI…" )}</main>}><AssistantChat /></Suspense>;
}
import { localizedText } from "@/i18n/inline";
