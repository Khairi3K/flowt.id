import { describe, expect, it } from "vitest";
import { categoryDefinitions } from "@/data/seed/categories";
import { categoryName, defaultCategoryNames } from "./category-names";

describe("default category translations", () => {
  it("provides Indonesian and English labels for every stable category id", () => {
    expect(categoryDefinitions).toHaveLength(42);

    for (const [id] of categoryDefinitions) {
      expect(defaultCategoryNames.id[id], id).toBeTruthy();
      expect(defaultCategoryNames.en[id], id).toBeTruthy();
      expect(categoryName(id, "missing", "id")).not.toBe("missing");
      expect(categoryName(id, "missing", "en")).not.toBe("missing");
    }
  });
});
