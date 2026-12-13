import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

test("English UI renders across product routes and mobile/tablet widths", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/settings");
  await page.getByRole("button", { name: "English" }).click();
  const evidence = resolve("docs/design/screens/batch-5/i18n");
  await mkdir(evidence, { recursive: true });
  const routes = ["/home", "/accounts", "/accounts/new", "/transactions", "/expenses", "/budget", "/reports", "/bills", "/targets", "/assistant", "/add?tab=manual", "/add?tab=upload", "/recap", "/premium", "/settings", "/settings/about", "/help"];
  for (const route of routes) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const audit = await new AxeBuilder({ page }).analyze();
    expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
    await page.screenshot({ path: resolve(evidence, `after-${route.replace(/[^a-z0-9]+/gi, "-").replace(/-$/, "")}-390.png`), animations: "disabled" });
  }

  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: width === 360 ? 740 : 1024 });
    for (const route of ["/home", "/accounts", "/transactions", "/expenses", "/assistant", "/add?tab=manual", "/add?tab=upload"]) {
      await page.goto(route);
      const audit = await new AxeBuilder({ page }).analyze();
      expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
      await page.screenshot({ path: resolve(evidence, `after-${route.replace(/[^a-z0-9]+/gi, "-").replace(/-$/, "")}-${width}.png`), animations: "disabled" });
    }
  }
});

test("Flowt AI replies in English when the app language is English", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/settings");
  await page.getByRole("button", { name: "English" }).click();
  await page.goto("/assistant?testNoDelay=1");
  const input = page.getByLabel("Message Flowt AI");
  await input.fill("hello");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("li.chat-assistant-message").nth(0)).toContainText("Would you like to add a transaction");
  await input.fill("what is your name?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("li.chat-assistant-message").nth(1)).toContainText("I'm Flowt AI, your financial assistant");
});

test("language preference updates immediately and survives reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/settings");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Preferences and reminders" })).toBeVisible();
  await page.goto("/transactions");
  await expect(page.getByRole("heading", { name: "Transactions" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toContainText("Activity");
  await page.goto("/budget");
  await expect(page.getByText(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/)).toBeVisible();
  await page.goto("/help");
  await expect(page.getByRole("heading", { name: "Help center" })).toBeVisible();
  await page.getByRole("button", { name: "What can Flowt AI do?" }).click();
  await expect(page.getByText(/Flowt AI can summarize your data/)).toBeVisible();
  await page.goto("/recap");
  await expect(page.getByRole("heading", { name: "Weekly recap" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous week" })).toBeVisible();
  await expect(page.getByText(/Top category: Electricity & water/)).toBeVisible();
  await page.goto("/settings");
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("flowt-locale=en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});
