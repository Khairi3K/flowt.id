"use client";

import { useState } from "react";
import { HomeScreen } from "./home-screen";
import { useAuthSession } from "@/features/auth/hooks";
import {
  useLoadDemoData,
  useRepositoryData,
} from "@/data/repositories/hooks";
import { jakartaDate } from "@/lib/dates";

export function HomeDashboard() {
  const [today] = useState(() => jakartaDate());
  const session = useAuthSession();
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
    />
  );
}
