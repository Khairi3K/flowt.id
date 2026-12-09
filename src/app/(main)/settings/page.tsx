"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { useAuthSession, useLogout } from "@/features/auth/hooks";
import {
  useMutateAppData,
  useClearRepositoryData,
  useLoadDemoData,
  useRepositoryData,
} from "@/data/repositories/hooks";
import { translate } from "@/i18n/use-t";

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const logout = useLogout();
  const loadDemo = useLoadDemoData();
  const clearData = useClearRepositoryData();
  const mutateData = useMutateAppData();
  const { data: appData } = useRepositoryData();
  const [dataMessage, setDataMessage] = useState("");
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
  async function setFreePlan() {
    await mutateData.mutateAsync((current) => ({ ...current, profile: { ...current.profile, plan: "free" } }));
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
        <Button variant="outline" loading={logout.isPending} onClick={() => void signOut()} className="text-danger border-danger w-full sm:w-fit"><LogOut size={18} aria-hidden="true" />{label}</Button>
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-title font-title">Paket</h2><p className="text-body-sm text-muted">{appData?.profile.plan === "premium" ? "Premium aktif" : "Gratis"}</p></div>
        {appData?.profile.plan === "premium" && <Button variant="outline" loading={mutateData.isPending} onClick={() => void setFreePlan()}>Gunakan paket Gratis</Button>}
      </Card>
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
    </div>
  );
}
