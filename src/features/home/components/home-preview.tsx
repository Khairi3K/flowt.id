"use client";

import { useState } from "react";
import type { AppData, AuthUser } from "@/domain/types";
import { HomeScreen } from "./home-screen";

type PreviewState = "filled" | "loading" | "error" | "empty";

export function HomePreview({
  initialState,
  data,
  user,
  today,
}: {
  initialState: PreviewState;
  data: AppData;
  user: AuthUser;
  today: string;
}) {
  const [state, setState] = useState(initialState);
  const [empty, setEmpty] = useState(initialState === "empty");
  const previewData = empty
    ? { ...data, accounts: [], transactions: [], budgets: [], bills: [] }
    : data;
  return (
    <HomeScreen
      status={state === "loading" || state === "error" ? state : "success"}
      data={previewData}
      user={user}
      today={today}
      onRetry={() => setState("filled")}
      onLoadDemo={() => {
        setEmpty(false);
        setState("filled");
      }}
    />
  );
}
