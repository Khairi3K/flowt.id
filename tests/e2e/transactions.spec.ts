import { chooseDate, chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { AppData } from "../../src/domain/types";

const screenshots = resolve("docs/design/screens/phase-07");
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
function sortedTransactions(data: AppData) {
  return data.transactions.toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
}
function accountBalance(data: AppData, id: string) {
  const account = data.accounts.find((item) => item.id === id)!;
  return data.transactions.reduce((balance, tx) => {
    if (tx.type === "transfer") return tx.fromAccountId === id ? balance - tx.amountMinor : tx.toAccountId === id ? balance + tx.amountMinor : balance;
    if (tx.accountId !== id) return balance;
    return balance + (tx.type === "income" ? tx.amountMinor : -tx.amountMinor);
  }, account.openingBalanceMinor);
}
async function noSeriousA11y(page: Page) {
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
}
test("daftar transaksi mengelompokkan tanggal, menampilkan tipe campuran, dan responsif", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/transactions");
  await expect(page.getByRole("heading", { name: "Transaksi" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Kemarin" })).toBeVisible();
  const data = await readData(page);
  const transfer = data.transactions.find((transaction) => transaction.type === "transfer")!;
  const from = data.accounts.find((account) => account.id === transfer.fromAccountId)!;
  const to = data.accounts.find((account) => account.id === transfer.toAccountId)!;
  await page.goto("/transactions?type=transfer");
  await expect(page.locator(`a[href="/transactions/${transfer.id}"]`)).toContainText(`Dari ${from.name}`);
  await expect(page.locator(`a[href="/transactions/${transfer.id}"]`)).toContainText(`Ke ${to.name}`);
  await page.goto("/transactions");
  const first = sortedTransactions(data)[0]!;
  await expect(page.locator(`a[href="/transactions/${first.id}"]`)).toBeVisible();
  await save(page, "transaction-list-filled.png");
  await noSeriousA11y(page);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    const overflow = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1 || element.getBoundingClientRect().left < -1)
      .map((element) => ({ tag: element.tagName, right: Math.round(element.getBoundingClientRect().right), text: element.innerText.slice(0, 36) })));
    expect(dimensions.content, `Daftar overflow pada ${width}px: ${JSON.stringify(overflow)}`).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test("pencarian, filter kategori/akun/jenis/tanggal dan refresh URL", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  const data = await readData(page);
  const chosen = data.transactions.find((item) => item.type === "expense" && item.accountId === "acc-bca" && item.categoryId === "exp-dining")!;
  await page.goto("/transactions");
  await page.getByRole("textbox", { name: "Cari transaksi" }).fill(chosen.merchant || "Makanan");
  await page.getByRole("textbox", { name: "Cari transaksi" }).press("Enter");
  await expect(page).toHaveURL(/q=/);
  await expect(page.getByRole("link", { name: new RegExp(chosen.merchant || "Makanan", "i") }).first()).toBeVisible();
  await page.getByRole("button", { name: /Filter/ }).click();
  await save(page, "transaction-filters.png");
  await chooseSelectOption(page, "Jenis transaksi", "expense");
  await chooseSelectOption(page, "Akun", "acc-bca");
  await chooseSelectOption(page, "Kategori", "exp-dining");
  await chooseDate(page, "Dari tanggal", chosen.date);
  await chooseDate(page, "Sampai tanggal", chosen.date);
  await page.getByRole("button", { name: "Terapkan filter" }).click();
  await expect(page).toHaveURL(/type=expense/);
  await expect(page).toHaveURL(/account=acc-bca/);
  await expect(page).toHaveURL(/category=exp-dining/);
  await expect(page.getByRole("button", { name: /Pengeluaran/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Filter transaksi, 5 aktif/ })).toBeVisible();
  const rows = page.locator('a[href^="/transactions/"]');
  expect(await rows.count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Semua", exact: true }).click();
  await expect(page).not.toHaveURL(/type=/);
  await page.getByRole("button", { name: "Reset semua" }).click();
  await expect(page).toHaveURL("/transactions");
});

test("parameter URL tidak valid diabaikan dan pagination memuat halaman sampai akhir", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/transactions?type=bogus&account=../../secrets&from=2026-02-30&q=Indomaret");
  await expect(page.getByRole("heading", { name: "Transaksi" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Filter transaksi/ })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Cari transaksi" })).toHaveValue("Indomaret");
  await page.goto("/transactions");
  await expect(page.locator('a[href^="/transactions/"]').first()).toBeVisible();
  const before = await page.locator('a[href^="/transactions/"]').count();
  expect(before).toBe(20);
  const nextPage = page.getByRole("button", { name: "Muat transaksi berikutnya" });
  while (await nextPage.count()) {
    await nextPage.click();
    await expect.poll(async () => (await nextPage.count()) === 0 || await nextPage.isEnabled()).toBe(true);
  }
  const data = await readData(page);
  await expect(page.getByText(`Semua ${data.transactions.length} transaksi sudah ditampilkan`)).toBeVisible();
  expect(await page.locator('a[href^="/transactions/"]').count()).toBe(data.transactions.length);
});

test("detail edit mengubah saldo, Home, dan daftar tanpa mengubah jenis", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/home");
  const homeBalanceBefore = await page.getByRole("region", { name: "Total saldo" }).innerText();
  const initial = await readData(page);
  const transaction = sortedTransactions(initial).find((item) => item.type === "expense" && item.merchant)!;
  const beforeBalance = accountBalance(initial, transaction.accountId);
  await page.goto(`/transactions/${transaction.id}`);
  await expect(page.getByRole("heading", { name: "Detail transaksi" })).toBeVisible();
  await expect(page.getByText(transaction.merchant)).toBeVisible();
  await save(page, "transaction-detail-expense.png");
  await noSeriousA11y(page);
  await page.getByRole("button", { name: "Ubah" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Jenis transaksi tidak dapat diubah setelah dibuat.")).toBeVisible();
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill(`Rp${(transaction.amountMinor + 10_000).toLocaleString("id-ID")}`);
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const updated = await readData(page);
  expect(accountBalance(updated, transaction.accountId)).toBe(beforeBalance - 10_000);
  expect(updated.transactions.find((item) => item.id === transaction.id)?.type).toBe("expense");
  await expect(page.getByText(new RegExp(`${(transaction.amountMinor + 10_000).toLocaleString("id-ID")}`))).toBeVisible();
  await page.goto("/home");
  await expect(page.getByRole("region", { name: "Total saldo" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Total saldo" })).not.toHaveText(homeBalanceBefore);
  await page.goto("/transactions");
  await expect(page.locator(`a[href="/transactions/${transaction.id}"]`)).toBeVisible();
});

test("hapus transaksi konfirmasi dan urungkan memulihkan saldo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  const data = await readData(page);
  const transaction = sortedTransactions(data).find((item) => item.type === "income")!;
  const count = data.transactions.length;
  await page.goto(`/transactions/${transaction.id}`);
  await page.getByRole("button", { name: "Hapus transaksi" }).click();
  await save(page, "transaction-delete-confirmation.png");
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus transaksi" }).click();
  await expect(page).toHaveURL(/\/transactions$/);
  expect((await readData(page)).transactions.some((item) => item.id === transaction.id)).toBe(false);
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect.poll(async () => (await readData(page)).transactions.length).toBe(count);
  expect((await readData(page)).transactions.some((item) => item.id === transaction.id)).toBe(true);
});

test("hapus pembayaran tagihan mengembalikan status belum dibayar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/add");
  await chooseSelectOption(page, "Bayar tagihan (opsional)", "bill-internet");
  await page.getByRole("button", { name: "Simpan" }).click();
  const payment = (await readData(page)).transactions.find((item) => item.billId === "bill-internet")!;
  expect((await readData(page)).bills.find((item) => item.id === "bill-internet")?.dueDate).toBe("2027-01-12");
  await page.goto(`/transactions/${payment.id}`);
  await expect(page.getByText(/Internet rumah · Lunas/)).toBeVisible();
  await save(page, "transaction-detail-bill.png");
  await page.getByRole("button", { name: "Hapus transaksi" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus transaksi" }).click();
  await expect.poll(async () => (await readData(page)).bills.find((item) => item.id === "bill-internet")?.dueDate).toBe("2026-12-12");
});

test("hapus transfer beserta biaya admin, urungkan mengembalikan keduanya", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/add");
  await page.getByRole("button", { name: "Transfer" }).click();
  await page.getByRole("textbox", { name: "Nominal transaksi" }).fill("Rp100.000");
  await chooseSelectOption(page, "Akun asal", "acc-bca");
  await chooseSelectOption(page, "Akun tujuan", "acc-mandiri");
  const feeInput = page.getByRole("textbox", { name: "Biaya admin (opsional)" });
  await feeInput.fill("2500");
  await expect(page.locator('section[aria-label="Masukkan nominal"]').last().locator('[aria-live="polite"]')).toHaveText("Rp2.500");
  await page.getByRole("button", { name: "Simpan" }).click();
  const afterCreate = await readData(page);
  const fee = afterCreate.transactions.find((item) => item.relatedTransactionId)!;
  const transfer = afterCreate.transactions.find((item) => item.id === fee.relatedTransactionId)!;
  await page.goto(`/transactions/${transfer.id}`);
  await expect(page.getByText("Biaya admin terkait")).toBeVisible();
  await save(page, "transaction-detail-transfer.png");
  await page.getByRole("button", { name: "Hapus transaksi" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("biaya admin terkait akan dihapus bersama");
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus transaksi" }).click();
  await expect.poll(async () => (await readData(page)).transactions.some((item) => item.id === transfer.id || item.id === fee.id)).toBe(false);
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect.poll(async () => (await readData(page)).transactions.some((item) => item.id === fee.id && item.relatedTransactionId === transfer.id)).toBe(true);
  const restored = await readData(page);
  expect(restored.transactions.some((item) => item.id === transfer.id)).toBe(true);
  expect(restored.transactions.some((item) => item.id === fee.id && item.relatedTransactionId === transfer.id)).toBe(true);
});

test("transaksi pada akun lama yang sudah hilang tetap bisa dilihat dan dihapus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  const data = await readData(page);
  const transaction = data.transactions.find((item) => item.accountId === "acc-bca" && item.type === "expense")!;
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    data.accounts = data.accounts.filter((account: { id: string }) => account.id !== "acc-bca");
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
  });
  await page.goto(`/transactions/${transaction.id}`);
  await expect(page.getByText("Akun dihapus")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ubah" })).toHaveCount(0);
  await page.getByRole("button", { name: "Hapus transaksi" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Hapus transaksi" }).click();
  await expect.poll(async () => (await readData(page)).transactions.some((item) => item.id === transaction.id)).toBe(false);
});

test("empty dan hasil pencarian kosong punya state berbeda", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Kosongkan data" }).click();
  await page.goto("/transactions");
  await expect(page.getByText("Belum ada transaksi")).toBeVisible();
  await save(page, "transaction-list-empty.png");
  await page.goto("/settings");
  await page.getByRole("button", { name: "Muat data demo" }).click();
  await page.goto("/transactions?q=tidak-ada-merchant-ini");
  await expect(page.getByText("Tidak ada hasil")).toBeVisible();
  await save(page, "transaction-list-no-results.png");
});

test("detail pemasukan menampilkan nominal positif dan semua field", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  const transaction = sortedTransactions(await readData(page)).find((item) => item.type === "income")!;
  await page.goto(`/transactions/${transaction.id}`);
  await expect(page.getByText("+" + new Intl.NumberFormat("id-ID", { style: "currency", currency: transaction.currency, maximumFractionDigits: 0 }).format(transaction.amountMinor).replace(/\s/g, ""))).toBeVisible();
  await expect(page.getByText("Pemasukan", { exact: true }).first()).toBeVisible();
  await save(page, "transaction-detail-income.png");
});

test("preview state list siap untuk screenshot loading dan error", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const state of ["loading", "error", "empty", "no-results"] as const) {
    await page.goto(`/dev/transactions-preview?state=${state}`);
    if (state === "loading") await expect(page.getByRole("status", { name: "Memuat transaksi" })).toBeVisible();
    if (state === "error") await expect(page.getByRole("heading", { name: "Transaksi belum bisa dimuat" })).toBeVisible();
    if (state === "empty") await expect(page.getByRole("heading", { name: "Belum ada transaksi" })).toBeVisible();
    if (state === "no-results") await expect(page.getByRole("heading", { name: "Tidak ada hasil" })).toBeVisible();
    await save(page, `transaction-list-${state}.png`);
  }
});

test("route daftar filter tersedia untuk akses keyboard dan navigasi detail", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await loginDemo(page);
  const data = await readData(page);
  const transaction = sortedTransactions(data)[0]!;
  await page.goto("/transactions");
  await page.getByRole("link", { name: "Transaksi", exact: true }).focus().catch(() => undefined);
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Transaksi" })).toHaveAttribute("aria-current", "page");
  await page.locator(`a[href="/transactions/${transaction.id}"]`).click();
  await expect(page.getByRole("heading", { name: "Detail transaksi" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Transaksi" })).toHaveAttribute("aria-current", "page");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content, `Detail overflow pada ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
  await noSeriousA11y(page);
});
