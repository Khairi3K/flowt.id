"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LocalAuthClient } from "./local";
import { ApiAuthClient } from "./api";
import type { AuthClient } from "./types";

const AuthClientContext = createContext<AuthClient | null>(null);

export function AuthClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" ? new ApiAuthClient() : new LocalAuthClient(), []);
  return <AuthClientContext value={client}>{children}</AuthClientContext>;
}

export function useAuthClient(): AuthClient {
  const client = useContext(AuthClientContext);
  if (!client) throw new Error("AuthClientProvider belum dipasang.");
  return client;
}
