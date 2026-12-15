import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

test("UX-4 removes the second transactions header and keeps the center add control aligned", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/transactions");
  await expect(page.getByRole("heading", { name: "Transaksi", level: 1 })).toBeVisible();
  await expect(page.locator(".brand-topbar")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Tambah", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Tambah transaksi" })).toHaveCount(1);
  await page.goto("/home");
  const add = page.locator(".bottom-nav__add");
  await expect(add).toBeVisible();
  await expect(add.locator(".bottom-nav__add-glyph")).toHaveCSS("width", "48px");
  await expect(add.getByText("Tambah")).toHaveCount(0);
  await mkdir(resolve("docs/design/ux4/evidence/390"), { recursive: true });
  await page.screenshot({ path: resolve("docs/design/ux4/evidence/390/home-navigation.png"), animations: "disabled" });
});
