"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthSession, useLogout } from "@/features/auth/hooks";
import { translate } from "@/i18n/use-t";

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const logout = useLogout();
  const label = translate("id", "authLogout");
  async function signOut() {
    await logout.mutateAsync();
    router.replace("/masuk");
  }
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-4 p-4 sm:p-6">
      <header className="grid gap-1">
        <h1 className="text-h1 font-h1 text-ink">Pengaturan</h1>
        <p className="text-body-sm text-muted">Profil akun Flowt.</p>
      </header>
      <Card className="grid gap-4">
        <div className="grid gap-1">
          <h2 className="text-title font-title text-ink">{session?.user.name}</h2>
          <p className="text-body-sm text-muted break-words">{session?.user.email}</p>
        </div>
        <Button variant="outline" loading={logout.isPending} onClick={() => void signOut()} className="text-danger border-danger w-full sm:w-fit">{label}</Button>
      </Card>
    </div>
  );
}
