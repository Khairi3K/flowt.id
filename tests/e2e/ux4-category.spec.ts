import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

test("UX-4 category sheet is seeded, grouped, searchable, and creates a category", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/add");
  await page.getByRole("button", { name: "Kategori" }).click();
  const dialog = page.getByRole("dialog", { name: "Kategori" });
  await expect(dialog.getByRole("heading", { name: "Terakhir dipakai" })).toBeVisible();
  await expect(dialog.getByRole("option")).toHaveCount(32);
  await mkdir(resolve("docs/design/ux4/evidence/390"), { recursive: true });
  await page.screenshot({ path: resolve("docs/design/ux4/evidence/390/category-picker.png"), animations: "disabled" });
  await dialog.getByRole("textbox", { name: "Cari pilihan" }).fill("kopi");
  await expect(dialog.getByRole("option", { name: /Kopi & jajan/ })).toBeVisible();
  await expect(dialog.getByRole("option")).toHaveCount(1);
  await expect(dialog.getByText("Kategori wajib dipilih.")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Buat kategori" }).click();
  await dialog.getByRole("textbox", { name: "Nama kategori baru" }).fill("Kelas musik");
  await dialog.getByRole("button", { name: "Simpan kategori" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("[data-value]").filter({ hasText: "Kelas musik" })).toBeVisible();
});
