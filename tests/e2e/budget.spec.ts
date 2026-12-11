import { chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { AppData } from "../../src/domain/types";
import { createDemoData } from "../../src/data/seed/demo";
import { createBudgetReferenceFixture } from "../fixtures/budget-reference";

const screenshots = resolve("docs/design/screens/phase-09");
const month = "2026-12";

async function save(page: Page, name: string) {
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: resolve(screenshots, name), animations: "disabled" });
}

async function loginDemo(page: Page, width = 390, height = 844) {
  await page.clock.install({ time: new Date("2026-12-08T12:00:00+07:00") });
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function writeData(page: Page, data: AppData) {
  await page.evaluate((value) => localStorage.setItem("flowt:data:v2", JSON.stringify(value)), data);
  await page.goto(`/budget?month=${month}`);
  await expect(page.getByRole("region", { name: "Sisa budget" })).toBeVisible();
}

async function noSeriousA11y(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations.filter((issue) => ["serious", "critical"].includes(issue.impact ?? ""))).toEqual([]);
}

test("fixture referensi mengikuti nominal dan sisa harian, responsif serta aksesibel", async ({ page }) => {
  await loginDemo(page);
  await writeData(page, createBudgetReferenceFixture());
  await expect(page.getByText("Rp1.000.000", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Terpakai Rp0 (0%)", { exact: true })).toBeVisible();
  await expect(page.getByText(/Rp41\.000 per hari bulan ini/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Budget tanpa kategori/ })).toBeVisible();
  await save(page, "budget-reference-390.png");
  await noSeriousA11y(page);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await save(page, "budget-reference-1280.png");
});

test("mengubah total memperbarui batas dan nominal sisa per hari", async ({ page }) => {
  await loginDemo(page);
  await writeData(page, createBudgetReferenceFixture());
  await page.getByRole("button", { name: "Ubah total" }).click();
  await page.getByRole("textbox", { name: "Total budget bulanan" }).fill("2000000");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByText("Rp2.000.000", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/Rp83\.000 per hari bulan ini/)).toBeVisible();
});

test("menambah alokasi, menawarkan kenaikan total, lalu menghapus alokasi ke tanpa kategori", async ({ page }) => {
  await loginDemo(page);
  await writeData(page, createBudgetReferenceFixture());
  await page.getByRole("button", { name: "+ Tambah" }).click();
  await noSeriousA11y(page);
  await chooseSelectOption(page, "Pilih kategori", "exp-dining");
  await page.getByRole("textbox", { name: "Batas kategori" }).fill("600000");
  await expect(page.getByText("Belum dialokasikan: Rp400.000")).toBeVisible();
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("link", { name: /Makan di luar/ })).toBeVisible();
  await expect.poll(async () => (await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"))).budgets.find((budget: { categoryId: string; month: string }) => budget.month === month && budget.categoryId === "exp-dining")?.id).toBeTruthy();
  const foodBudgetId = await page.evaluate((targetMonth) => (JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}").budgets as Array<{ id: string; categoryId: string; month: string }>).find((budget) => budget.month === targetMonth && budget.categoryId === "exp-dining")?.id, month);
  await page.goto(`/budget/${foodBudgetId}`);
  await noSeriousA11y(page);
  await page.goto(`/budget?month=${month}`);

  await page.getByRole("button", { name: "+ Tambah" }).click();
  await chooseSelectOption(page, "Pilih kategori", "exp-transit");
  const limitInput = page.getByRole("textbox", { name: "Batas kategori" });
  await limitInput.click();
  await expect(limitInput).toHaveValue("");
  await limitInput.fill("500000");
  await expect(page.locator('section[aria-label="Masukkan nominal"]').last().locator('[aria-live="polite"]')).toHaveText("Rp500.000");
  await page.getByRole("button", { name: "Simpan" }).click();
  await page.getByRole("button", { name: "Naikkan total jadi Rp1.100.000" }).click();
  await expect(page.getByText("Rp1.100.000", { exact: true }).first()).toBeVisible();

  const food = createBudgetReferenceFixture();
  food.budgets.push({ id: "budget-2026-12-exp-dining", month, categoryId: "exp-dining", limitMinor: 300_000, currency: "IDR" });
  food.transactions.push({ id: "food-history", accountId: "acc-bca", type: "expense", amountMinor: 80_000, currency: "IDR", date: "2026-12-06", createdAt: "2026-12-06T12:00:00+07:00", merchant: "Warung", categoryId: "exp-dining", note: "" });
  await writeData(page, food);
  await page.goto("/budget/budget-2026-12-exp-dining");
  await page.getByRole("button", { name: "Hapus alokasi" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog.getByText("Pengeluaran kategori ini akan masuk ke Budget tanpa kategori.")).toBeVisible();
  await dialog.getByRole("button", { name: "Hapus alokasi" }).click();
  await expect(page).toHaveURL(/\/budget\?month=2026-12$/);
  const uncategorized = page.getByRole("link", { name: /Budget tanpa kategori/ });
  await expect(uncategorized).toContainText("Rp80.000");
  await expect(uncategorized).toContainText("Rp1.000.000");
  const financialRows = uncategorized.locator("span.grid > span");
  const spentValue = await financialRows.nth(1).boundingBox();
  const limitValue = await financialRows.nth(3).boundingBox();
  expect(spentValue).not.toBeNull();
  expect(limitValue).not.toBeNull();
  expect(Math.abs(spentValue!.x - limitValue!.x)).toBeLessThan(1);
  await noSeriousA11y(page);
});

test("toast ambang muncul setelah menyimpan expense dan transaksi transfer tidak dihitung", async ({ page }) => {
  await loginDemo(page);
  const data = createBudgetReferenceFixture();
  data.budgets.push({ id: "budget-2026-12-exp-dining", month, categoryId: "exp-dining", limitMinor: 300_000, currency: "IDR" });
  data.transactions.push({ id: "food-before", accountId: "acc-bca", type: "expense", amountMinor: 230_000, currency: "IDR", date: "2026-12-05", createdAt: "2026-12-05T12:00:00+07:00", merchant: "Belanja", categoryId: "exp-dining", note: "" });
  await writeData(page, data);
  await page.goto("/add");
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("20000");
  await page.getByRole("button", { name: "Simpan transaksi", exact: true }).click();
  await expect(page).toHaveURL(/\/budget\?month=2026-12$/);
  await page.clock.runFor(150);
  await expect(page.getByText(/Makan di luar.*melewati 80%/)).toBeVisible();

  await page.goto("/add");
  await page.getByRole("button", { name: "Transfer", exact: true }).click();
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("200000");
  await chooseSelectOption(page, "Akun tujuan", "acc-mandiri");
  await page.getByRole("button", { name: "Simpan transaksi", exact: true }).click();
  await expect(page).toHaveURL(/\/budget\?month=2026-12$/);
  await expect(page.getByText(/Terpakai Rp250\.000 \(/)).toBeVisible();
});

test("empty state bisa salin budget, membuat saran, dan chip membuka Flowt AI", async ({ page }) => {
  await loginDemo(page);
  const data = createDemoData("2026-12-08");
  await page.evaluate((value) => localStorage.setItem("flowt:data:v2", JSON.stringify(value)), data);
  await page.goto("/budget?month=2027-01");
  await page.getByRole("button", { name: "Salin dari bulan lalu" }).click();
  await expect(page).toHaveURL(/\/budget\?month=2027-01$/);
  await expect(page.getByRole("region", { name: "Sisa budget" })).toBeVisible();
  await page.goto("/budget?month=2027-02");
  await page.getByRole("button", { name: "Isi otomatis dari pengeluaranmu" }).click();
  await expect(page.getByRole("heading", { name: "Saran budget" })).toBeVisible();
  await expect(page.getByLabel("Saran total")).toBeVisible();
  await page.getByRole("button", { name: "Simpan saran budget" }).click();
  await expect(page.getByRole("region", { name: "Sisa budget" })).toBeVisible();
  await page.getByRole("link", { name: "Gimana caranya belanja lebih efisien?" }).click();
  await expect(page).toHaveURL("/assistant");
  await expect(page.getByText("Gimana caranya belanja lebih efisien?", { exact: true })).toBeVisible();
  await expect(page.getByText("Tanya apa saja soal keuanganmu", { exact: false })).toHaveCount(0);
});

test("data demo menampilkan status beragam di HP, tablet, dan desktop", async ({ page }) => {
  await loginDemo(page);
  await page.goto(`/budget?month=${month}`);
  await expect(page.getByRole("region", { name: "Sisa budget" })).toBeVisible();
  await save(page, "budget-demo-390.png");
  await noSeriousA11y(page);
  for (const [width, height, file] of [[360, 844, ""], [390, 844, ""], [768, 900, "budget-demo-768.png"], [1024, 800, ""], [1280, 800, "budget-demo-1280.png"], [1440, 900, ""]] as const) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    if (file) await save(page, file);
  }
  const allocationLinks = page.locator("a[href^='/budget/budget-2026-12-']");
  await expect(allocationLinks.first()).toContainText("Lewat");
});
