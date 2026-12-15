"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { useAuthSession, useLogout } from "@/features/auth/hooks";
import {
  useMutateAppData,
  useClearRepositoryData,
  useLoadDemoData,
  useRepositoryData,
  useUserSettings,
  useSaveUserSettings,
  useSavePlan,
  useImportLocalData,
} from "@/data/repositories/hooks";
import { translate } from "@/i18n/use-t";
import { applyDocumentLocale } from "@/i18n/locale-cookie";

const settingsLinks = [
  { href: "/premium", key: "settingsViewPackages" },
  { href: "/help", key: "settingsHelpCenter" },
  { href: "/recap", key: "settingsWeeklyRecap" },
  { href: "/shared", key: "settingsSharedView" },
  { href: "/settings/about", key: "settingsAboutFlowt" },
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const logout = useLogout();
  const loadDemo = useLoadDemoData();
  const clearData = useClearRepositoryData();
  const mutateData = useMutateAppData();
  const savePlan = useSavePlan();
  const importLocal = useImportLocalData();
  const { data: appData } = useRepositoryData();
  const settingsQuery = useUserSettings();
  const activeLocale = settingsQuery.data?.locale;
  const saveSettings = useSaveUserSettings();
  const [dataMessage, setDataMessage] = useState("");
  useEffect(() => {
    if (!activeLocale) return;
    applyDocumentLocale(activeLocale);
  }, [activeLocale]);
  const label = translate("id", "authLogout");
  async function signOut() {
    await logout.mutateAsync();
    router.replace("/masuk");
  }
  async function loadDemoData() {
    await loadDemo.mutateAsync();
    setDataMessage(translate("id", "homeLoadDemo"));
  }
  async function clearDemoData() {
    await clearData.mutateAsync();
    setDataMessage(translate("id", "demoDataCleared"));
  }
  async function importBrowserData() {
    try {
      const result = await importLocal.mutateAsync();
      setDataMessage(translate("id", result.imported ? "settingsImportSuccess" : "settingsImportEmpty"));
    } catch {
      setDataMessage(translate("id", "settingsImportFailure"));
    }
  }
  async function setFreePlan() {
    await savePlan.mutateAsync("free");
  }
  async function setLocale(locale: "id" | "en") {
    if (!settingsQuery.data) return;
    applyDocumentLocale(locale);
    await saveSettings.mutateAsync({ ...settingsQuery.data, locale });
  }
  return (
    <main className="flowt-page flowt-page--wide">
      <header className="grid gap-1">
        <h1 className="text-h1 font-h1 text-ink">{translate("id", "settingsTitle")}</h1>
        <p className="text-body-sm text-muted">{translate("id", "settingsProfileDescription")}</p>
      </header>
      <Card className="grid gap-4">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{session?.user.name}</h2>
          <p className="text-body-sm text-muted break-words">{session?.user.email}</p>
        </div>
        <form className="grid gap-2 sm:grid-cols-[1fr_auto]" onSubmit={(event) => { event.preventDefault(); const value = new FormData(event.currentTarget).get("nickname"); if (typeof value === "string" && value.trim()) void mutateData.mutateAsync((current) => ({ ...current, profile: { ...current.profile, name: value.trim() } })); }}><Input label={translate("id", "settingsNickname")} name="nickname" defaultValue={appData?.profile.name ?? session?.user.name ?? ""} /><Button type="submit" loading={mutateData.isPending}>{translate("id", "settingsSaveName")}</Button></form>
        <Button variant="outline" loading={logout.isPending} onClick={() => void signOut()} className="text-danger border-danger w-full sm:w-fit"><LogOut size={18} aria-hidden="true" />{label}</Button>
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-title">{translate("id", "settingsPlan")}</h2><p className="text-body-sm text-muted">{appData?.profile.plan === "premium" ? translate("id", "settingsPremiumActive") : translate("id", "settingsFree")}</p></div>
        {appData?.profile.plan === "premium" && <Button variant="outline" loading={savePlan.isPending} onClick={() => void setFreePlan()}>{translate("id", "settingsUseFreePlan")}</Button>}
      </Card>
      {settingsQuery.data ? <Card className="grid min-h-96 gap-3"><h2 className="text-title font-title text-ink">{translate("id", "settingsPreferences")}</h2><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{translate("id", "settingsLanguage")}</legend><div className="flex flex-wrap gap-2">{([ ["id", "Bahasa Indonesia"], ["en", "English"] ] as const).map(([locale, label]) => <Button key={locale} type="button" variant={settingsQuery.data!.locale === locale ? "primary" : "outline"} aria-pressed={settingsQuery.data!.locale === locale} onClick={() => void setLocale(locale)}>{label}</Button>)}</div></fieldset><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{translate("id", "settingsDefaultCurrency")}</legend><div className="flex flex-wrap gap-2">{(["IDR", "USD", "SGD", "MYR"] as const).map((currency) => <Button key={currency} type="button" variant={settingsQuery.data.defaultCurrency === currency ? "primary" : "outline"} aria-pressed={settingsQuery.data.defaultCurrency === currency} onClick={() => void saveSettings.mutateAsync({ ...settingsQuery.data!, defaultCurrency: currency })}>{currency}</Button>)}</div></fieldset><label className="flex min-h-11 items-center justify-between gap-3 text-body-sm">{translate("id", "settingsBillReminders")}<input type="checkbox" checked={settingsQuery.data.billReminders} onChange={(event) => void saveSettings.mutateAsync({ ...settingsQuery.data!, billReminders: event.target.checked })} /></label><label className="flex min-h-11 items-center justify-between gap-3 text-body-sm">{translate("id", "settingsWeeklyReminder")}<input type="checkbox" checked={settingsQuery.data.weeklyRecapReminder} onChange={(event) => void saveSettings.mutateAsync({ ...settingsQuery.data!, weeklyRecapReminder: event.target.checked })} /></label><nav className="flex flex-wrap gap-4 text-body-sm text-primary">{settingsLinks.map(({ href, key }) => <Link key={href} className="inline-flex min-h-11 items-center" href={href}>{translate("id", key)}</Link>)}</nav></Card> : <Card aria-busy="true" className="grid min-h-96 gap-4"><span aria-hidden="true" className="h-6 w-40 flowt-skeleton rounded-control bg-surface-muted"/><span aria-hidden="true" className="h-11 flowt-skeleton rounded-control bg-surface-muted"/><span aria-hidden="true" className="h-11 flowt-skeleton rounded-control bg-surface-muted"/><span aria-hidden="true" className="h-11 flowt-skeleton rounded-control bg-surface-muted"/><span aria-hidden="true" className="h-20 flowt-skeleton rounded-control bg-surface-muted"/></Card>}
      <Card className="grid gap-3">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{translate("id", "settingsDataDemo")}</h2>
          <p className="text-body-sm text-muted">{translate("id", "settingsLoadDemoDescription")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void loadDemoData()} loading={loadDemo.isPending}>
            {translate("id", "homeLoadDemo")}
          </Button>
          <AlertDialog
            title={translate("id", "settingsClearDataTitle")}
            description={translate("id", "settingsClearDataDescription")}
            confirmLabel={translate("id", "settingsClearDataAction")}
            onConfirm={() => void clearDemoData()}
            trigger={
              <Button variant="outline" loading={clearData.isPending}>
                {translate("id", "settingsClearData")}
              </Button>
            }
          />
        </div>
        {dataMessage && <p role="status" className="text-body-sm text-success">{dataMessage}</p>}
      </Card>
      {process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" && <Card className="grid gap-3">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{translate("id", "settingsBrowserImport")}</h2>
          <p className="text-body-sm text-muted">{translate("id", "settingsBrowserImportDescription")}</p>
        </div>
        <AlertDialog
          title={translate("id", "settingsImportBrowserTitle")}
          description={translate("id", "settingsImportBrowserDescription")}
          confirmLabel={translate("id", "settingsImport")}
          onConfirm={() => void importBrowserData()}
          trigger={<Button variant="outline" loading={importLocal.isPending}>{translate("id", "settingsImportLocal")}</Button>}
        />
      </Card>}
    </main>
  );
}
