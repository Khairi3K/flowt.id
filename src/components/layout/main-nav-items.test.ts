import { describe, expect, it } from "vitest";
import { isMainNavActive, mainNavItems } from "./main-nav-items";

describe("main navigation", () => {
  it("provides the five mobile destinations", () => {
    expect(mainNavItems.map((item) => item.href)).toEqual([
      "/home",
      "/expenses",
      "/add",
      "/budget",
      "/transactions",
    ]);
  });

  it("marks transaction detail pages as active", () => {
    expect(isMainNavActive("/transactions/tx-1", "/transactions")).toBe(true);
    expect(isMainNavActive("/accounts", "/transactions")).toBe(false);
  });
});
