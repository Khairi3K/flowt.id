import type { AuthSession } from "@/domain/types";
import type { loginSchema, registerSchema } from "@/domain/schemas";
import type { z } from "zod";

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export type AuthErrorCode = "email_in_use" | "invalid_credentials" | "invalid_input" | "unavailable";

export class AuthClientError extends Error {
  constructor(public readonly code: AuthErrorCode) {
    super(code);
    this.name = "AuthClientError";
  }
}

export interface AuthClient {
  register(input: RegisterInput): Promise<AuthSession>;
  login(input: LoginInput): Promise<AuthSession>;
  loginDemo(): Promise<AuthSession>;
  logout(): Promise<void>;
  getSession(): Promise<AuthSession | null>;
  getOnboardingComplete(): Promise<boolean>;
  completeOnboarding(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
}
