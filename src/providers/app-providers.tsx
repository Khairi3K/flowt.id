"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { RepositoryProvider } from "@/data/repositories/provider";
import { ToastViewport } from "@/components/ui/toast";
import { AuthClientProvider } from "@/data/auth/provider";
import { AuthRouteGuard } from "@/components/layout/auth-route-guard";
import { AssistantProvider } from "@/features/assistant/provider";
import { PwaServiceWorker } from "@/components/layout/pwa-service-worker";
import { LocaleHydrator } from "@/i18n/locale-hydrator";

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <RepositoryProvider>
        <AssistantProvider>
          <AuthClientProvider>
            <LocaleHydrator><AuthRouteGuard>{children}</AuthRouteGuard></LocaleHydrator>
            <PwaServiceWorker />
            <ToastViewport />
          </AuthClientProvider>
        </AssistantProvider>
      </RepositoryProvider>
    </QueryClientProvider>
  );
}
