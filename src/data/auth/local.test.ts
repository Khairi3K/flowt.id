import { beforeEach, describe, expect, it } from "vitest";
import { demoUser } from "@/data/seed/demo-user";
import { LocalAuthClient } from "./local";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    values,
  };
}

describe("LocalAuthClient", () => {
  let storage: ReturnType<typeof memoryStorage>;
  let client: LocalAuthClient;
  beforeEach(() => {
    storage = memoryStorage();
    client = new LocalAuthClient(storage);
  });

  it("registers, signs in with the matching password, and preserves only profile and session", async () => {
    const password = "contoh-aman-2026";
    const session = await client.register({ name: "Dita Prameswari", email: " Dita@contoh.id ", password, confirmPassword: password });
    expect(session.user).toMatchObject({ name: "Dita Prameswari", email: "dita@contoh.id" });
    expect(await client.getSession()).toEqual(session);
    const serialized = [...storage.values.values()].join("");
    expect(serialized).not.toContain(password);
    expect(serialized).toContain("profile");
    expect(serialized).toContain("session");
    expect(await new LocalAuthClient(storage).getSession()).toEqual(session);
    expect((await client.login({ email: "dita@contoh.id", password })).user).toEqual(session.user);
  });

  it("rejects a wrong password and a duplicate email", async () => {
    const password = "contoh-aman-2026";
    await client.register({ name: "Dita Prameswari", email: "dita@contoh.id", password, confirmPassword: password });
    await expect(client.login({ email: "dita@contoh.id", password: "kata-salah" })).rejects.toMatchObject({ code: "invalid_credentials" });
    await expect(client.register({ name: "Dita", email: "DITA@contoh.id", password, confirmPassword: password })).rejects.toMatchObject({ code: "email_in_use" });
    await expect(client.register({ name: "Akun", email: demoUser.email, password, confirmPassword: password })).rejects.toMatchObject({ code: "email_in_use" });
  });

  it("logs in to the demo user, logs out, and persists onboarding completion", async () => {
    expect((await client.loginDemo()).user).toEqual(demoUser);
    await client.logout();
    expect(await client.getSession()).toBeNull();
    await client.completeOnboarding();
    expect(await client.getOnboardingComplete()).toBe(true);
    expect(await new LocalAuthClient(storage).getOnboardingComplete()).toBe(true);
  });
});
