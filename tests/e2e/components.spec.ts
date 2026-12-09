import { mkdir } from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("galeri komponen responsif, aksesibel, dan bisa difoto", async ({ browser }) => {
  const errors: string[] = [];
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/dev/components");
    await expect(page.getByRole("heading", { name: "Galeri komponen" })).toBeVisible();
    const search = page.locator('[data-gallery-section="pattern-search-field"] input');
    await search.fill("cek");
    await expect(search).toHaveValue("cek");
    await search.clear();
    await expect(search).toHaveValue("");
    const sections = page.locator("[data-gallery-section]");
    const count = await sections.count();
    expect(count).toBe(38);
    const size = viewport.width === 390 ? "390" : "1280";
    const directory = path.join(process.cwd(), "docs/design/screens/phase-03", size);
    await mkdir(directory, { recursive: true });
    for (let index = 0; index < count; index += 1) {
      const section = sections.nth(index);
      const id = await section.getAttribute("data-gallery-section");
      await section.screenshot({ path: path.join(directory, `${id}.png`), animations: "disabled" });
    }
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const serious = axe.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
    expect(serious, JSON.stringify(serious.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })))).toEqual([]);

    await page.getByTestId("responsive-dialog-trigger").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const dialogAxe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const dialogSerious = dialogAxe.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
    expect(dialogSerious, JSON.stringify(dialogSerious.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })))).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await context.close();
  }
  expect(errors).toEqual([]);
});
