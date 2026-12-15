import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiAuthClient } from "./api";

describe("ApiAuthClient onboarding", () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores onboarding completion locally without requiring the session API", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("API unavailable"));
    vi.stubGlobal("fetch", mockFetch);
    const client = new ApiAuthClient();

    await expect(client.completeOnboarding()).resolves.toBeUndefined();
    expect(storage.get("flowt:onboarding:v1")).toBe("true");
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
