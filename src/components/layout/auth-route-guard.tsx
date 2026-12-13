"use client";
import { localizedText } from "@/i18n/inline";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuthRedirect } from "@/domain/auth-routing";
import { useAuthSession, useOnboardingState } from "@/features/auth/hooks";

export function AuthRouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useAuthSession();
  const onboarding = useOnboardingState();
  const isDevGallery = process.env.NODE_ENV !== "production" && pathname.startsWith("/dev/");
  const destination = isDevGallery || session.isPending || onboarding.isPending
    ? null
    : getAuthRedirect(pathname, session.data ?? null, onboarding.data ?? { complete: false, nextPath: null });

  useEffect(() => {
    if (destination) router.replace(destination);
  }, [destination, router]);

  if (session.isPending || onboarding.isPending || destination) {
    return <main aria-busy="true" aria-live="polite" className="text-body-sm text-muted grid min-h-dvh place-items-center">{localizedText("Menyiapkan Flowt…" )}</main>;
  }
  return children;
}
