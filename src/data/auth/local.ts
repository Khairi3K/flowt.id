import { demoUser } from "@/data/seed/demo-user";
import {
  authSessionSchema,
  loginSchema,
  registerSchema,
  storedAuthSchema,
} from "@/domain/schemas";
import type { AuthSession, AuthUser } from "@/domain/types";
import { AuthClientError, type AuthClient, type LoginInput, type RegisterInput } from "./types";

const AUTH_STORAGE_KEY = "flowt:auth:v1";
const ONBOARDING_STORAGE_KEY = "flowt:onboarding:v1";
interface AuthStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
interface StoredAuth {
  profile: AuthUser | null;
  session: AuthSession | null;
}
const emptyAuth = (): StoredAuth => ({ profile: null, session: null });

function browserStorage(): AuthStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

async function digestPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export class LocalAuthClient implements AuthClient {
  // Demo only: digests stay in memory; real credential verification belongs to Better Auth.
  private readonly passwordDigests = new Map<string, string>();

  constructor(private readonly storage: AuthStorage | null = browserStorage()) {}

  private read(): StoredAuth {
    try {
      const raw = this.storage?.getItem(AUTH_STORAGE_KEY);
      if (!raw) return emptyAuth();
      const parsed = storedAuthSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      // Reset malformed local demo data.
    }
    this.storage?.removeItem(AUTH_STORAGE_KEY);
    return emptyAuth();
  }

  private write(state: StoredAuth): void {
    this.storage?.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
  }

  private createSession(user: AuthUser): AuthSession {
    return authSessionSchema.parse({
      id: globalThis.crypto.randomUUID(),
      user,
      createdAt: new Date().toISOString(),
    });
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) throw new AuthClientError("invalid_input");
    const email = parsed.data.email.trim().toLowerCase();
    const state = this.read();
    if (email === demoUser.email || state.profile?.email.toLowerCase() === email) {
      throw new AuthClientError("email_in_use");
    }
    this.passwordDigests.set(email, await digestPassword(parsed.data.password));
    const user: AuthUser = {
      id: globalThis.crypto.randomUUID(),
      name: parsed.data.name.trim(),
      email,
    };
    const session = this.createSession(user);
    this.write({ profile: user, session });
    return session;
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) throw new AuthClientError("invalid_input");
    const email = parsed.data.email.trim().toLowerCase();
    const state = this.read();
    const expectedDigest = this.passwordDigests.get(email);
    if (
      !state.profile ||
      state.profile.email.toLowerCase() !== email ||
      !expectedDigest ||
      (await digestPassword(parsed.data.password)) !== expectedDigest
    ) {
      throw new AuthClientError("invalid_credentials");
    }
    const session = this.createSession(state.profile);
    this.write({ ...state, session });
    return session;
  }

  async loginDemo(): Promise<AuthSession> {
    const session = this.createSession(demoUser);
    this.write({ profile: demoUser, session });
    return session;
  }

  async logout(): Promise<void> {
    this.write({ ...this.read(), session: null });
  }

  async getSession(): Promise<AuthSession | null> {
    return this.read().session;
  }

  async getOnboardingComplete(): Promise<boolean> {
    return this.storage?.getItem(ONBOARDING_STORAGE_KEY) === "true";
  }

  async completeOnboarding(): Promise<void> {
    this.storage?.setItem(ONBOARDING_STORAGE_KEY, "true");
  }

  async requestPasswordReset(): Promise<void> {}
}
