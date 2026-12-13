"use client";
import { localizedText } from "@/i18n/inline";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { HomeScreen } from "./home-screen";
import { useAuthSession, useLogout } from "@/features/auth/hooks";
import {
  useLoadDemoData,
  useRepositoryData,
} from "@/data/repositories/hooks";
import { jakartaDate } from "@/lib/dates";

export function HomeDashboard() {
  const router = useRouter();
  const [today] = useState(() => jakartaDate());
  const session = useAuthSession();
  const logout = useLogout();
  const query = useRepositoryData();
  const loadDemo = useLoadDemoData();

  return (
    <HomeScreen
      status={query.isPending ? "loading" : query.isError ? "error" : "success"}
      data={query.data}
      user={session.data?.user}
      today={today}
      onRetry={() => void query.refetch()}
      onLoadDemo={() => loadDemo.mutate()}
      isLoadingDemo={loadDemo.isPending}
      onLogout={() => { void logout.mutateAsync().then(() => { toast.success(localizedText("Kamu sudah keluar.")); router.replace("/masuk"); }); }}
    />
  );
}
