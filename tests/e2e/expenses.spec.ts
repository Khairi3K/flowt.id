import { chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { expenseReport } from "../../src/domain/expense-analytics";
import { filterTransactions } from "../../src/domain/transaction-list";
import type { AppData } from "../../src/domain/types";
import { convertToIdr, formatMoney } from "../../src/lib/money";
import { groupSmallDonutItems } from "../../src/domain/expense-analytics";

const screenshots = resolve("docs/design/screens/phase-08");
const month = "2026-12";

async function save(page: Page, name: string) {
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: resolve(screenshots, name), animations: "disabled" });
}

async function loginDemo(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function readData(page: Page): Promise<AppData> {
  return page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as AppData);
}

async function noSeriousA11y(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations.filter((issue) => ["serious", "critical"].includes(issue.impact ?? ""))).toEqual([]);
}

test("pengeluaran menampilkan total bulan ini, tren enam bulan, dan kategori responsif", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/expenses?month=" + month);
  const data = await readData(page);
  const report = expenseReport(data, month);
  await expect(page.getByRole("heading", { name: "Pengeluaran", exact: true })).toBeAttached();
  await expect(page.getByRole("region", { name: "Total pengeluaran" }).getByText(formatMoney(report.totalMinor, report.currency), { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Grafik tren pengeluaran per bulan" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Diagram donat rincian pengeluaran" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Kategori" })).toHaveAttribute("aria-selected", "true");
  await save(page, "expenses-filled-category.png");
  await noSeriousA11y(page);

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), {
      message: "Halaman Pengeluaran overflow pada " + width + "px",
    }).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  const totalBox = await page.getByRole("region", { name: "Total pengeluaran" }).boundingBox();
  const detailsBox = await page.getByRole("tabpanel", { name: "Kategori" }).boundingBox();
  expect(totalBox).not.toBeNull();
  expect(detailsBox).not.toBeNull();
  expect(detailsBox!.x).toBeGreaterThan(totalBox!.x);
  expect(detailsBox!.y).toBeLessThan(totalBox!.y + totalBox!.height);
});

test("bulan dan akun mengubah total; akun USD memakai mata uangnya sendiri", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/expenses?month=2026-12");
  await page.getByRole("button", { name: "Bulan sebelumnya" }).click();
  await expect(page).toHaveURL(/month=2026-11/);
  await expect(page.getByText("November 2026")).toBeVisible();
  await page.getByRole("button", { name: "Bulan berikutnya" }).click();
  await expect(page).toHaveURL(/month=2026-12/);
  await chooseSelectOption(page, "Akun pengeluaran", "acc-wise");
  await expect(page).toHaveURL(/account=acc-wise/);
  const data = await readData(page);
  const report = expenseReport(data, "2026-12", "acc-wise");
  await expect(page.getByRole("region", { name: "Total pengeluaran" }).getByText(formatMoney(report.totalMinor, "USD"), { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Merchant" }).click();
  await expect(page.getByRole("tab", { name: "Merchant" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Spotify", { exact: true })).toBeVisible();
  await save(page, "expenses-tab-merchant-usd.png");
  await page.getByRole("tab", { name: "Akun" }).click();
  await expect(page.getByRole("tab", { name: "Akun" })).toHaveAttribute("aria-selected", "true");
  await save(page, "expenses-tab-account-usd.png");
  await chooseSelectOption(page, "Akun pengeluaran", "");
  await expect(page).not.toHaveURL(/account=/);
});

test("kategori, akun, dan merchant membuka daftar transaksi dengan filter periode", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/expenses?month=2026-12");
  let data = await readData(page);
  let report = expenseReport(data, month);
  const category = report.categories[0]!;
  await page.getByRole("link", { name: new RegExp(category.label) }).first().click();
  await expect(page).toHaveURL(new RegExp("category=" + category.id));
  await expect(page).toHaveURL(/from=2026-12-01/);
  await expect(page).toHaveURL(/to=2026-12-31/);
  await expect(page.getByRole("heading", { name: "Transaksi" })).toBeVisible();
  const categoryFilters = { type: "expense" as const, category: category.id, from: "2026-12-01", to: "2026-12-31" };
  const categoryRows = filterTransactions(data.transactions, categoryFilters, data.categories);
  const categoryTotal = categoryRows.reduce((sum, transaction) => {
    const rate = data.rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
    return sum + convertToIdr(transaction.amountMinor, transaction.currency, rate);
  }, 0);
  expect(categoryTotal).toBe(report.categories.find((item) => item.id === category.id)?.amountMinor);
  const visibleRows = await page.locator('a[href^="/transactions/"]').count();
  expect(visibleRows).toBe(Math.min(20, categoryRows.length));

  await page.goto("/expenses?month=2026-12&tab=account");
  data = await readData(page);
  report = expenseReport(data, month);
  const account = report.accounts[0]!;
  const accountLink = page.getByRole("link", { name: new RegExp(account.label) });
  const accountUrl = new URL((await accountLink.getAttribute("href"))!, "http://flowt.test");
  expect(accountUrl.searchParams.get("account") ?? accountUrl.searchParams.get("accounts")).toContain(account.id);
  await accountLink.click();
  await expect(page).toHaveURL(/from=2026-12-01/);

  await page.goto("/expenses?month=2026-12&tab=merchant");
  const merchant = report.merchants[0]!;
  const merchantLink = page.getByRole("link", { name: new RegExp(merchant.label) });
  const merchantUrl = new URL((await merchantLink.getAttribute("href"))!, "http://flowt.test");
  expect(merchantUrl.searchParams.get("merchant") ?? merchantUrl.searchParams.get("merchants")).toContain(merchant.id);
  await merchantLink.click();
  await expect(page).toHaveURL(/from=2026-12-01/);
});

test("irisan donat kategori membuka transaksi kategori yang dipilih", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/expenses?month=2026-12");
  const report = expenseReport(await readData(page), month);
  const item = groupSmallDonutItems(report.categories)[0]!;
  const firstSlice = page.getByRole("img", { name: "Diagram donat rincian pengeluaran" }).locator("svg path").first();
  await expect(firstSlice).toBeVisible();
  await firstSlice.dispatchEvent("click");
  if (item.id === "__other__") await expect(page).toHaveURL(new RegExp("categories=" + item.filterIds.join(",")));
  else await expect(page).toHaveURL(new RegExp("category=" + item.id));
  await expect(page).toHaveURL(/from=2026-12-01/);
});

test("periode tanpa pengeluaran menampilkan state kosong yang jelas", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/expenses?month=2025-01");
  await expect(page.getByRole("heading", { name: "Belum ada pengeluaran" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Tambah pengeluaran" })).toHaveAttribute("href", "/add");
  await expect(page.getByRole("img", { name: "Grafik tren pengeluaran per bulan" })).toHaveCount(0);
  await save(page, "expenses-empty.png");
});

test("pengeluaran baru dari tambah memperbarui laporan periode yang sama", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/expenses?month=2026-12");
  const before = expenseReport(await readData(page), month).totalMinor;
  await page.getByRole("link", { name: "Tambah" }).click();
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("Rp50.000");
  await page.getByLabel("Merchant").fill("Kantin Fase 8");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/expenses\?month=2026-12$/);
  const data = await readData(page);
  expect(expenseReport(data, month).totalMinor).toBe(before + 50_000);
  await expect(page.getByRole("region", { name: "Total pengeluaran" }).getByText(formatMoney(before + 50_000), { exact: true })).toBeVisible();
});

test("state loading, error, dan empty tersedia untuk screenshot", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const state of ["loading", "error", "empty"] as const) {
    await page.goto("/dev/expenses-preview?state=" + state);
    if (state === "loading") await expect(page.getByRole("status", { name: "Memuat pengeluaran" })).toBeVisible();
    if (state === "error") await expect(page.getByRole("heading", { name: "Pengeluaran belum bisa dimuat" })).toBeVisible();
    if (state === "empty") await expect(page.getByRole("heading", { name: "Belum ada pengeluaran" })).toBeVisible();
    await save(page, "expenses-" + state + ".png");
  }
});
