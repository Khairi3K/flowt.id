import { describe, expect, it } from "vitest";
import { getHelpContent, hasCompleteHelpTranslations } from "./help-content";

describe("help translations", () => {
  it("keeps the same searchable articles and topics in Indonesian and English", () => {
    const id = getHelpContent("id");
    const en = getHelpContent("en");
    expect(hasCompleteHelpTranslations()).toBe(true);
    expect(en.articles).toHaveLength(id.articles.length);
    expect(en.topics).toHaveLength(id.topics.length);
    expect(en.articles.every((article) => article.title && article.body && article.topic)).toBe(true);
  });
});
