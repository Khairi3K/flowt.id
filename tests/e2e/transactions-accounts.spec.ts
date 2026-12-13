import { chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { AppData } from "../../src/domain/types";
import { totalBalanceIdr } from "../../src/domain/balances";

const screenshots = resolve("docs/design/screens/phase-06");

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

function balanceOf(data: AppData, id: string) {
  const account = data.accounts.find((item) => item.id === id)!;
  return data.transactions.reduce((balance, transaction) => {
    if (transaction.type === "transfer") {
      if (transaction.fromAccountId === id) return balance - transaction.amountMinor;
      if (transaction.toAccountId === id) return balance + transaction.amountMinor;
      return balance;
    }
    if (transaction.accountId !== id) return balance;
    return balance + (transaction.type === "income" ? transaction.amountMinor : -transaction.amountMinor);
  }, account.openingBalanceMinor);
}

function money(amountMinor: number, currency = "IDR") {
  const exponent = currency === "IDR" ? 0 : 2;
  return new Intl.NumberFormat("id-ID", { style: "currency", currency, maximumFractionDigits: exponent, minimumFractionDigits: 0 })
    .format(amountMinor / 10 ** exponent)
    .replace(/\s/g, "")
    .replace(/^-/, "−");
}

async function expectAccountBalance(page: Page, accountId: string) {
  const data = await readData(page);
  const account = data.accounts.find((item) => item.id === accountId)!;
  await page.goto(`/accounts/${accountId}`);
  await expect(page.getByRole("region", { name: "Saldo akun" }).locator(".tabular-nums"))
    .toHaveAttribute("aria-label", money(balanceOf(data, accountId), account.currency));
}

async function fillAmount(page: Page, amount: string) {
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill(amount);
}

async function expectNoSeriousA11yIssues(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations.filter((issue) => ["serious", "critical"].includes(issue.impact ?? ""))).toEqual([]);
}

test("pengeluaran mengurangi saldo akun, memperbarui Home, dan tampil di detail akun", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/add");
  await expect(page.getByRole("tablist", { name: "Jenis tambah transaksi" })).toBeVisible();
  await save(page, "transaction-expense-empty.png");
  await expectNoSeriousA11yIssues(page);
  await fillAmount(page, "Rp25.000");
  await page.getByLabel("Merchant").fill("Warung Sederhana");
  await save(page, "transaction-expense-filled.png");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Warung Sederhana").first()).toBeVisible();
  const total = await page.getByRole("region", { name: "Total saldo" }).locator(".tabular-nums").first().getAttribute("aria-label");
  const data = await readData(page);
  expect(total).toBe(money(totalBalanceIdr(data.accounts, data.transactions, data.rates)));
  await expectAccountBalance(page, "acc-bca");
  await expect(page.getByRole("region", { name: "Pengeluaran akun ini" })).toContainText("Warung Sederhana");
});

test("pemasukan menambah saldo dan tercatat sebagai pemasukan bulan ini", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/add");
  await page.getByRole("button", { name: "Pemasukan" }).click();
  await save(page, "transaction-income-empty.png");
  await fillAmount(page, "Rp100.000");
  await page.getByLabel("Sumber pemasukan").fill("Honor proyek");
  await chooseSelectOption(page, "Kategori", "inc-other");
  await save(page, "transaction-income-filled.png");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText("Honor proyek").first()).toBeVisible();
  await expectAccountBalance(page, "acc-bca");
});

test("transfer antar akun mengubah saldo masing-masing tanpa mengubah total Home", async ({ page }) => {
  await loginDemo(page);
  const beforeTotal = await page.getByRole("region", { name: "Total saldo" }).locator(".tabular-nums").first().getAttribute("aria-label");
  await page.goto("/add");
  await page.getByRole("button", { name: "Transfer" }).click();
  await save(page, "transaction-transfer-empty.png");
  await fillAmount(page, "Rp100.000");
  await chooseSelectOption(page, "Akun asal", "acc-bca");
  await chooseSelectOption(page, "Akun tujuan", "acc-mandiri");
  await save(page, "transaction-transfer-filled.png");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("region", { name: "Total saldo" }).locator(".tabular-nums").first()).toHaveAttribute("aria-label", beforeTotal!);
  await expectAccountBalance(page, "acc-bca");
  await expectAccountBalance(page, "acc-mandiri");
  const data = await readData(page);
  const transfers = data.transactions.filter((item) => item.type === "transfer");
  expect(transfers.at(-1)).toMatchObject({ fromAccountId: "acc-bca", toAccountId: "acc-mandiri", amountMinor: 100_000 });
});

test("biaya transfer menjadi pengeluaran terpisah", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/add");
  await page.getByRole("button", { name: "Transfer" }).click();
  await fillAmount(page, "Rp100.000");
  await chooseSelectOption(page, "Akun asal", "acc-bca");
  await chooseSelectOption(page, "Akun tujuan", "acc-mandiri");
  const feeInput = page.getByRole("textbox", { name: "Biaya admin (opsional)" });
  await feeInput.click();
  await expect(feeInput).toHaveValue("");
  await feeInput.fill("2500");
  await expect(page.locator('section[aria-label="Masukkan nominal"]').last().locator('[aria-live="polite"]')).toHaveText("Rp2.500");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/home$/);
  const data = await readData(page);
  expect(data.transactions.slice(-2).map((item) => item.type).sort()).toEqual(["expense", "transfer"]);
  expect(data.transactions.find((item) => item.merchant === "Biaya admin transfer")).toMatchObject({ accountId: "acc-bca", amountMinor: 2_500 });
  await expectAccountBalance(page, "acc-bca");
});

test("pembayaran tagihan menautkan billId dan memotong saldo sekali", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/add");
  await chooseSelectOption(page, "Bayar tagihan (opsional)", "bill-internet");
  await expect(page.getByLabel("Nominal transaksi")).toHaveValue("Rp385.000");
  await save(page, "transaction-bill-filled.png");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/home$/);
  const data = await readData(page);
  expect(data.transactions.at(-1)).toMatchObject({ billId: "bill-internet", amountMinor: 385_000, accountId: "acc-bca" });
  expect(data.transactions.at(-1)?.billDueDate).toBe("2026-12-12");
  expect(data.bills.find((bill) => bill.id === "bill-internet")?.dueDate).toBe("2027-01-12");
  await expectAccountBalance(page, "acc-bca");
});

test("akun baru muncul di Home dan dapat dipakai untuk transaksi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/accounts/new?returnTo=%2Fhome");
  await save(page, "account-add-empty.png");
  await page.getByLabel("Nama akun").fill("Dana perjalanan");
  await chooseSelectOption(page, "Institusi", "other");
  await page.getByRole("textbox", { name: "Saldo awal" }).fill("Rp750.000");
  await save(page, "account-add-filled.png");
  await page.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("region", { name: "Akun" }).getByRole("link", { name: /Dana perjalanan/ })).toBeVisible();
  const accountId = (await readData(page)).accounts.find((item) => item.name === "Dana perjalanan")!.id;
  await page.goto("/add");
  await chooseSelectOption(page, "Akun", accountId);
  await fillAmount(page, "Rp50.000");
  await expect(page.getByRole("textbox", { name: "Nominal transaksi" })).not.toHaveValue("Rp0");
  await page.getByLabel("Merchant").fill("Toko baru");
  await page.getByRole("button", { name: "Simpan transaksi" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expectAccountBalance(page, accountId);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    expect(dimensions.scroll, `Akun overflow pada ${width}px`).toBeLessThanOrEqual(dimensions.width);
  }
  await page.goto("/add");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    expect(dimensions.scroll, `Form transaksi overflow pada ${width}px`).toBeLessThanOrEqual(dimensions.width);
  }
  await page.goto("/accounts");
  await expect(page.getByRole("link", { name: /Dana perjalanan/ })).toBeVisible();
});

test("akun kosong dapat dihapus dengan konfirmasi dan akun bertransaksi diblokir", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/accounts/new?returnTo=%2Fhome");
  await page.getByLabel("Nama akun").fill("Akun uji hapus");
  await page.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page).toHaveURL(/\/home$/);
  const accountId = (await readData(page)).accounts.find((item) => item.name === "Akun uji hapus")!.id;
  await page.goto(`/accounts/${accountId}`);
  await save(page, "account-empty.png");
  await expectNoSeriousA11yIssues(page);
  await expect(page.getByText("Belum ada transaksi pada akun ini.")).toBeVisible();
  await page.getByRole("button", { name: "Hapus", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus akun" }).click();
  await expect(page).toHaveURL(/\/accounts$/);
  expect((await readData(page)).accounts.some((item) => item.id === accountId)).toBe(false);
  await page.goto("/accounts/acc-bca");
  await expect(page.getByRole("button", { name: "Hapus", exact: true })).toBeDisabled();
  await expect(page.getByText("Akun yang memiliki riwayat transaksi tidak dapat dihapus.")).toBeVisible();
});

test("akun dapat diubah dan mata uang terkunci setelah ada transaksi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/accounts/new?returnTo=%2Fhome");
  await page.getByLabel("Nama akun").fill("Akun sebelum edit");
  await page.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page).toHaveURL(/\/home$/);
  const accountId = (await readData(page)).accounts.find((item) => item.name === "Akun sebelum edit")!.id;
  await page.goto(`/accounts/${accountId}`);
  await save(page, "account-detail.png");
  await page.getByRole("button", { name: "Ubah" }).click();
  await page.getByLabel("Nama akun").fill("Dana diperbarui");
  await page.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page.getByRole("heading", { name: "Dana diperbarui" })).toBeVisible();
  await page.goto("/accounts/acc-bca");
  await page.getByRole("button", { name: "Ubah" }).click();
  await expect(page.getByLabel("Mata uang")).toBeDisabled();
});

test("validasi menolak nominal kosong dan transfer ke akun yang sama", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/add");
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("0");
  await save(page, "transaction-error-zero.png");
  await expect(page.getByRole("button", { name: "Simpan" })).toBeDisabled();
  await expect(page.getByText("Nominal harus lebih dari nol.")).toBeVisible();
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("");
  await expect(page.getByRole("button", { name: "Simpan" })).toBeDisabled();
  await page.getByRole("button", { name: "Transfer" }).click();
  await chooseSelectOption(page, "Akun asal", "acc-bca");
  await chooseSelectOption(page, "Akun tujuan", "acc-bca");
  await save(page, "transaction-transfer-error.png");
  await expect(page.getByRole("alert").filter({ hasText: "Akun tujuan harus berbeda dari akun asal." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Simpan" })).toBeDisabled();
});
