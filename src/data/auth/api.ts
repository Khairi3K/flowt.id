"use client";
import { AuthClientError, type AuthClient, type LoginInput, type RegisterInput } from "./types";
import type { AuthSession } from "@/domain/types";

const ONBOARDING_STORAGE_KEY = "flowt:onboarding:v1";
type BetterAuthSession = { session: { id: string; createdAt: string | Date }; user: { id: string; name: string; email: string } };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, credentials: "include", headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
  } catch {
    throw new AuthClientError("unavailable");
  }
  const result = await response.json().catch(() => null) as T | null;
  if (!response.ok) throw new AuthClientError(response.status === 400 ? "invalid_input" : "invalid_credentials");
  return result as T;
}

function mapSession(value: BetterAuthSession | null): AuthSession | null {
  if (!value?.session || !value.user) return null;
  return { id: value.session.id, createdAt: new Date(value.session.createdAt).toISOString(), user: value.user };
}

export class ApiAuthClient implements AuthClient {
  async register(input: RegisterInput) {
    await request<unknown>("/api/auth/sign-up/email", { method: "POST", body: JSON.stringify(input) });
    const session = (await this.getSession()) ?? await this.readSession();
    if (await this.getOnboardingComplete()) await request("/api/profile/onboarding", { method: "POST", body: "{}" });
    return session;
  }

  async login(input: LoginInput) {
    await request<unknown>("/api/auth/sign-in/email", { method: "POST", body: JSON.stringify(input) });
    const session = (await this.getSession()) ?? await this.readSession();
    if (await this.getOnboardingComplete()) await request("/api/profile/onboarding", { method: "POST", body: "{}" });
    return session;
  }

  async loginDemo(): Promise<AuthSession> { throw new AuthClientError("invalid_credentials"); }
  async logout() { await request<void>("/api/auth/sign-out", { method: "POST", body: "{}" }); }
  async getSession() { return mapSession(await request<BetterAuthSession | null>("/api/auth/get-session", { cache: "no-store" })); }
  async getOnboardingComplete() {
    const localComplete = typeof window !== "undefined" && window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
    if (!(await this.getSession())) return localComplete;
    try {
      const result = await request<{ complete: boolean }>("/api/profile/onboarding", { cache: "no-store" });
      return result.complete || localComplete;
    } catch { return localComplete; }
  }
  async completeOnboarding() {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    if (await this.getSession()) await request("/api/profile/onboarding", { method: "POST", body: "{}" });
  }
  async requestPasswordReset(email: string) {
    await request<void>("/api/auth/request-password-reset", { method: "POST", body: JSON.stringify({ email, redirectTo: "/lupa-password" }) });
  }

  private async readSession(): Promise<AuthSession> {
    const session = await this.getSession();
    if (!session) throw new AuthClientError("invalid_credentials");
    return session;
  }
}
