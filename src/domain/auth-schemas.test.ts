import { describe, expect, it } from "vitest";
import { forgotPasswordSchema, loginSchema, registerSchema } from "./schemas";

describe("auth schemas", () => {
  it("accepts valid login and email recovery input", () => {
    expect(loginSchema.safeParse({ email: "dita@example.id", password: "x" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "dita@example.id" }).success).toBe(true);
  });

  it("validates registration fields, password match, and length boundaries", () => {
    const base = { name: "Dita", email: "dita@example.id", password: "aman1234", confirmPassword: "aman1234" };
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, name: "D" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, email: "alamat-salah" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "pendek", confirmPassword: "pendek" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, confirmPassword: "tidaksama" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "a".repeat(129), confirmPassword: "a".repeat(129) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, name: "Dita".repeat(16) }).success).toBe(false);
  });
});
