import { Suspense } from "react";
import { AssistantChat } from "@/features/assistant/components/assistant-chat";
export default function AssistantPage() {
  return <Suspense fallback={<main role="status" className="p-4">Memuat Flowt AI…</main>}><AssistantChat /></Suspense>;
}
