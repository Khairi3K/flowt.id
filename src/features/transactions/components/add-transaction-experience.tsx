"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManualTransactionPage } from "./manual-transaction-page";
import { AssistantChat } from "@/features/assistant/components/assistant-chat";
import { UploadScreen } from "@/features/upload/components/upload-screen";
import { translate } from "@/i18n/use-t";
const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
function AddTabs() {
  const search = useSearchParams(), router = useRouter();
  const requested = search.get("tab");
  const value = requested === "ai" || requested === "upload" ? requested : "manual";
  function select(tab: string) { router.replace(tab === "manual" ? "/add" : "/add?tab=" + tab, { scroll: false }); }
  return <main data-ai-screen={value === "ai" ? "true" : undefined} className="min-h-dvh bg-canvas add-experience">
      <Tabs value={value} onValueChange={select} className="min-h-dvh w-full min-w-0">
        <header className="safe-top-padding rounded-b-panel bg-primary px-4 pb-4 pt-3 text-on-primary">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <Link href="/home" aria-label={t("assistantBack")} className="grid min-h-11 shrink-0 place-items-center rounded-full px-2 text-body-sm hover:bg-primary-strong">{t("assistantBack")}</Link>
            <TabsList variant="segmented" aria-label={t("addTransactionTabs")} className="grid min-h-11 min-w-0 flex-1 grid-cols-3 bg-primary-strong">
          <TabsTrigger variant="segmented" className="min-w-0 flex-1 px-2 text-body-sm" value="manual">{t("manualTab")}</TabsTrigger>
          <TabsTrigger variant="segmented" className="min-w-0 flex-1 px-2 text-body-sm" value="ai">Flowt AI</TabsTrigger>
          <TabsTrigger variant="segmented" className="min-w-0 flex-1 px-2 text-body-sm" value="upload">{t("uploadTab")}</TabsTrigger>
            </TabsList>
          </div>
        </header>
        <TabsContent forceMount value="manual" className={value === "manual" ? "mx-auto mt-4 max-w-2xl" : "hidden"}><ManualTransactionPage embedded /></TabsContent>
        <TabsContent forceMount value="ai" className={value === "ai" ? "assistant-tab-content" : "hidden"}><AssistantChat embedded /></TabsContent>
        <TabsContent forceMount value="upload" className={value === "upload" ? "mx-auto mt-4 max-w-2xl" : "hidden"}><UploadScreen /></TabsContent>
      </Tabs>
  </main>;
}
export function AddTransactionExperience() {
  return <Suspense fallback={<main role="status" className="p-4">{t("loading")}</main>}><AddTabs /></Suspense>;
}
