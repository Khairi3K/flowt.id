import { describe, expect, it } from "vitest";
import type { AuthSession } from "./types";
import { getAuthRedirect } from "./auth-routing";

const session: AuthSession = {
  id: "1234567890123456",
  user: { id: "user-demo", name: "Dita", email: "dita@flowt.id" },
  createdAt: "2026-12-08T12:00:00.000Z",
};
const fresh = { complete: false, nextPath: null };
const completed = { complete: true, nextPath: null };

describe("getAuthRedirect", () => {
  it("routes first-run visitors to onboarding and skip to sign-in", () => {
    expect(getAuthRedirect("/", null, fresh)).toBe("/onboarding");
    expect(getAuthRedirect("/budget", null, fresh)).toBe("/onboarding");
    expect(getAuthRedirect("/onboarding", null, fresh)).toBeNull();
    expect(getAuthRedirect("/onboarding", null, { complete: true, nextPath: "/daftar" })).toBe("/daftar");
  });

  it("protects the shell and redirects signed-in users away from auth routes", () => {
    expect(getAuthRedirect("/home", null, completed)).toBe("/masuk");
    expect(getAuthRedirect("/daftar", session, completed)).toBe("/home");
    expect(getAuthRedirect("/home", session, completed)).toBeNull();
    expect(getAuthRedirect("/", session, completed)).toBe("/home");
  });

  it("preserves the development gallery and redirects legacy routes", () => {
    expect(getAuthRedirect("/dev/components", null, fresh)).toBeNull();
    expect(getAuthRedirect("/welcome", null, fresh)).toBe("/onboarding");
    expect(getAuthRedirect("/login", null, completed)).toBe("/masuk");
  });

  it("leaves public shared views accessible without signing in", () => {
    expect(getAuthRedirect("/shared/view/opaque-token", null, fresh)).toBeNull();
  });
});
