import type { AuthSession } from "./types";

export interface OnboardingRouteState {
  complete: boolean;
  nextPath: string | null;
}

const authPaths = new Set(["/masuk", "/daftar", "/lupa-password"]);

export function getAuthRedirect(
  pathname: string,
  session: AuthSession | null,
  onboarding: OnboardingRouteState,
): string | null {
  if (pathname.startsWith("/dev/")) return null;
  if (pathname.startsWith("/shared/view/")) return null;
  if (pathname === "/") {
    if (!onboarding.complete) return "/onboarding";
    return session ? "/home" : "/masuk";
  }
  if (pathname === "/welcome") return session ? "/home" : "/onboarding";
  if (pathname === "/login") return session ? "/home" : "/masuk";
  if (pathname === "/onboarding") {
    if (session) return "/home";
    if (onboarding.complete) return onboarding.nextPath ?? "/masuk";
    return null;
  }
  if (!onboarding.complete) return "/onboarding";
  if (session && authPaths.has(pathname)) return "/home";
  if (!session && !authPaths.has(pathname)) return "/masuk";
  return null;
}
