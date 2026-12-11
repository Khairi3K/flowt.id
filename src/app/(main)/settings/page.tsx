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

const settingsLinks = [
  { href: "/premium", label: "Lihat paket" },
  { href: "/help", label: "Pusat bantuan" },
  { href: "/recap", label: "Rekap mingguan" },
  { href: "/shared", label: "Tampilan bersama" },
  { href: "/settings/about", label: "Tentang Flowt" },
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
    document.documentElement.lang = activeLocale;
    document.cookie = `flowt-locale=${activeLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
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
      setDataMessage(result.imported ? "Data browser berhasil diimpor ke akun ini." : "Tidak ada data lokal untuk diimpor.");
    } catch {
      setDataMessage("Impor tidak dilakukan. Data mungkin sudah pernah diimpor; periksa data akun dan coba lagi.");
    }
  }
  async function setFreePlan() {
    await savePlan.mutateAsync("free");
  }
  async function setLocale(locale: "id" | "en") {
    if (!settingsQuery.data) return;
    await saveSettings.mutateAsync({ ...settingsQuery.data, locale });
  }
  return (
    <div className="flowt-page flowt-page--wide">
      <header className="grid gap-1">
        <h1 className="text-h1 font-h1 text-ink">Pengaturan</h1>
        <p className="text-body-sm text-muted">Profil akun Flowt.</p>
      </header>
      <Card className="grid gap-4">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{session?.user.name}</h2>
          <p className="text-body-sm text-muted break-words">{session?.user.email}</p>
        </div>
        <form className="grid gap-2 sm:grid-cols-[1fr_auto]" onSubmit={(event) => { event.preventDefault(); const value = new FormData(event.currentTarget).get("nickname"); if (typeof value === "string" && value.trim()) void mutateData.mutateAsync((current) => ({ ...current, profile: { ...current.profile, name: value.trim() } })); }}><Input label="Nama panggilan" name="nickname" defaultValue={appData?.profile.name ?? session?.user.name ?? ""} /><Button type="submit" loading={mutateData.isPending}>Simpan nama</Button></form>
        <Button variant="outline" loading={logout.isPending} onClick={() => void signOut()} className="text-danger border-danger w-full sm:w-fit"><LogOut size={18} aria-hidden="true" />{label}</Button>
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-title">Paket</h2><p className="text-body-sm text-muted">{appData?.profile.plan === "premium" ? "Premium aktif" : "Gratis"}</p></div>
        {appData?.profile.plan === "premium" && <Button variant="outline" loading={savePlan.isPending} onClick={() => void setFreePlan()}>Gunakan paket Gratis</Button>}
      </Card>
      {settingsQuery.data && <Card className="grid gap-3"><h2 className="text-title font-title text-ink">{settingsQuery.data.locale === "en" ? "Preferences and reminders" : "Preferensi dan pengingat"}</h2><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{settingsQuery.data.locale === "en" ? "Language" : "Bahasa"}</legend><div className="flex flex-wrap gap-2">{([ ["id", "Bahasa Indonesia"], ["en", "English"] ] as const).map(([locale, label]) => <Button key={locale} type="button" variant={settingsQuery.data!.locale === locale ? "primary" : "outline"} aria-pressed={settingsQuery.data!.locale === locale} onClick={() => void setLocale(locale)}>{label}</Button>)}</div></fieldset><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{settingsQuery.data.locale === "en" ? "Default currency" : "Mata uang default"}</legend><div className="flex flex-wrap gap-2">{(["IDR", "USD", "SGD", "MYR"] as const).map((currency) => <Button key={currency} type="button" variant={settingsQuery.data.defaultCurrency === currency ? "primary" : "outline"} aria-pressed={settingsQuery.data.defaultCurrency === currency} onClick={() => void saveSettings.mutateAsync({ ...settingsQuery.data!, defaultCurrency: currency })}>{currency}</Button>)}</div></fieldset><label className="flex min-h-11 items-center justify-between gap-3 text-body-sm">{settingsQuery.data.locale === "en" ? "Bill reminders" : "Pengingat tagihan"}<input type="checkbox" checked={settingsQuery.data.billReminders} onChange={(event) => void saveSettings.mutateAsync({ ...settingsQuery.data!, billReminders: event.target.checked })} /></label><label className="flex min-h-11 items-center justify-between gap-3 text-body-sm">{settingsQuery.data.locale === "en" ? "Weekly recap reminders" : "Pengingat rekap mingguan"}<input type="checkbox" checked={settingsQuery.data.weeklyRecapReminder} onChange={(event) => void saveSettings.mutateAsync({ ...settingsQuery.data!, weeklyRecapReminder: event.target.checked })} /></label><nav className="flex flex-wrap gap-4 text-body-sm text-primary">{settingsLinks.map(({ href, label: text }) => <Link key={href} className="inline-flex min-h-11 items-center" href={href}>{text}</Link>)}</nav></Card>}
      <Card className="grid gap-3">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{translate("id", "demoData")}</h2>
          <p className="text-body-sm text-muted">{translate("id", "demoDataHelp")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void loadDemoData()} loading={loadDemo.isPending}>
            {translate("id", "homeLoadDemo")}
          </Button>
          <AlertDialog
            title="Kosongkan data?"
            description="Saldo, transaksi, budget, dan tagihan lokal akan dihapus dari browser ini."
            confirmLabel={translate("id", "demoDataClear")}
            onConfirm={() => void clearDemoData()}
            trigger={
              <Button variant="outline" loading={clearData.isPending}>
                {translate("id", "demoDataClear")}
              </Button>
            }
          />
        </div>
        {dataMessage && <p role="status" className="text-body-sm text-success">{dataMessage}</p>}
      </Card>
      {process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" && <Card className="grid gap-3">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">Impor data browser</h2>
          <p className="text-body-sm text-muted">Salin akun, transaksi, budget, tagihan, target, preferensi, percakapan, dan tautan berbagi lokal ke akun. Data lokal tetap tersedia di browser sebagai cadangan.</p>
        </div>
        <AlertDialog
          title="Impor data dari browser?"
          description="Data lokal akan digabungkan dengan data akun. Impor hanya bisa dilakukan satu kali untuk akun ini."
          confirmLabel="Impor data"
          onConfirm={() => void importBrowserData()}
          trigger={<Button variant="outline" loading={importLocal.isPending}>Impor data lokal</Button>}
        />
      </Card>}
    </div>
  );
}
