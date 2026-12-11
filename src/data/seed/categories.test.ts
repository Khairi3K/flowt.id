import { describe, expect, it } from "vitest";
import { categoryDefinitions, categories, categoryGroup, ensureDefaultCategories } from "./categories";
import { categoryIcons } from "@/components/patterns/category-icon";
import { defaultCategoryNames } from "@/i18n/category-names";

describe("default category catalog", () => {
  it("contains 32 expense and 10 income categories with renderable Lucide icons", () => {
    expect(categories.filter((category) => category.kind === "expense")).toHaveLength(32);
    expect(categories.filter((category) => category.kind === "income")).toHaveLength(10);
    expect(new Set(categories.map(({ id }) => id)).size).toBe(42);
    for (const [id, , , icon] of categoryDefinitions) expect(categoryIcons[icon], `${id} uses ${icon}`).toBeDefined();
    for (const [id] of categoryDefinitions) {
      expect(defaultCategoryNames.id[id], `${id} has an Indonesian label`).toBeTruthy();
      expect(defaultCategoryNames.en[id], `${id} has an English label`).toBeTruthy();
    }
  });

  it("adds missing defaults idempotently without overwriting a user's customization", () => {
    const customized = { ...categories[0]!, name: "Makan favorit", icon: "coffee" };
    const migrated = ensureDefaultCategories([customized]);
    expect(migrated).toHaveLength(42);
    expect(migrated[0]).toEqual(customized);
    expect(ensureDefaultCategories(migrated)).toEqual(migrated);
  });

  it("groups every default category exactly once", () => {
    expect(categories.every(({ id }) => categoryGroup(id) !== null)).toBe(true);
  });
});
