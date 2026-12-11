import { expect, test } from "@playwright/test";

test("Home and transaction account pickers use the same loaded account collection", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/home");
  const accountSummary = page.getByRole("button", { name: /Semua rekening/ });
  await expect(accountSummary).toBeVisible();
  const accountCount = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}").accounts.length as number);
  await page.goto("/add");
  await page.locator('button[aria-haspopup="listbox"]').filter({ hasText: "Tabungan utama" }).click();
  await expect(page.getByRole("listbox", { name: "Akun" }).getByRole("option")).toHaveCount(accountCount);
});
