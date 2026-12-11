import { expect, test } from "@playwright/test";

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
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Transactions" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toContainText("Activity");
  await page.goto("/budget");
  await expect(page.getByText(/(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/)).toBeVisible();
  await page.goto("/settings");
  await expect.poll(() => page.evaluate(() => document.cookie)).toContain("flowt-locale=en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "Bahasa Indonesia" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
});
