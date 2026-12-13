import { describe, expect, it } from "vitest";
import { businessMessages, translateBusiness } from "./business";

describe("business translations", () => {
  it("has matching Indonesian and English message keys", () => {
    expect(Object.keys(businessMessages.id).toSorted()).toEqual(Object.keys(businessMessages.en).toSorted());
  });

  it("provides both locale values", () => {
    expect(translateBusiness("id", "brand")).toBe("Flowt Bisnis");
    expect(translateBusiness("en", "brand")).toBe("Flowt for Business");
  });
});
