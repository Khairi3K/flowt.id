"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LocalAuthClient } from "./local";
import type { AuthClient } from "./types";

const AuthClientContext = createContext<AuthClient | null>(null);

export function AuthClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => new LocalAuthClient(), []);
  return <AuthClientContext value={client}>{children}</AuthClientContext>;
}

export function useAuthClient(): AuthClient {
  const client = useContext(AuthClientContext);
  if (!client) throw new Error("AuthClientProvider belum dipasang.");
  return client;
}
