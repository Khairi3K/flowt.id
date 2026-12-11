import { chooseDate, chooseMonth, chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { AppData } from "../../src/domain/types";
import { createDemoData } from "../../src/data/seed/demo";
import { accountBalance } from "../../src/domain/balances";

const out = resolve("docs/design/screens/phase-10");
async function setup(page: Page) {
  await page.clock.install({ time: new Date("2026-12-08T12:00:00+07:00") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/"); await page.getByRole("button", { name: "Lewati" }).click(); await page.getByRole("button", { name: "Coba akun demo" }).click();
}
async function data(page: Page): Promise<AppData> { return page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as AppData); }
async function shot(page: Page, name: string) { await mkdir(out, { recursive: true }); await page.screenshot({ path: resolve(out, name), animations: "disabled" }); }
async function accessible(page: Page) { const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze(); expect(results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]); }

test("buat tagihan, bayar lewat transaksi, kurangi saldo sekali dan majukan jatuh tempo", async ({ page }) => {
  await setup(page); await page.goto("/bills"); await page.getByRole("button", { name: "Tambah tagihan" }).click(); await accessible(page);
  await page.getByLabel("Nama tagihan").fill("PLN rumah"); await page.getByRole("textbox", { name: "Nominal" }).fill("Rp250.000");
  await chooseDate(page, "Jatuh tempo", "2026-12-20"); await chooseSelectOption(page, "Pengulangan", "monthly");
  await chooseSelectOption(page, "Kategori", "exp-utilities"); await chooseSelectOption(page, "Akun pembayaran", "acc-bca"); await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("link", { name: "PLN rumah" })).toBeVisible(); await shot(page, "bills-390.png"); await accessible(page);
  const before = await data(page); const balanceBefore = accountBalance(before.accounts.find((item) => item.id === "acc-bca")!, before.transactions); const newBill = before.bills.find((item) => item.name === "PLN rumah")!;
  await page.getByRole("link", { name: "PLN rumah" }).click(); await expect(page.getByRole("heading", { name: "PLN rumah" })).toBeVisible(); await shot(page, "bill-detail-390.png"); await accessible(page); await page.getByRole("link", { name: "Bayar tagihan" }).click();
  await expect(page.getByLabel("Bayar tagihan (opsional)")).toHaveAttribute("data-value", newBill.id);
  await page.getByRole("button", { name: "Simpan" }).click(); await expect(page).toHaveURL(/\/bills\//);
  const after = await data(page); const bill = after.bills.find((item) => item.name === "PLN rumah")!;
  expect(after.transactions.filter((item) => item.billId === bill.id)).toHaveLength(1);
  expect(after.transactions.find((item) => item.billId === bill.id)?.billDueDate).toBe("2026-12-20");
  expect(bill.dueDate).toBe("2027-01-20");
  expect(accountBalance(after.accounts.find((item) => item.id === "acc-bca")!, after.transactions)).toBe(balanceBefore - 250_000);
});

test("buat target dan setoran menaikkan progres tanpa mengubah saldo akun", async ({ page }) => {
  await setup(page); await page.goto("/targets"); await page.getByRole("button", { name: "Tambah target" }).click(); await accessible(page);
  await page.getByLabel("Nama target").fill("Dana laptop"); await page.getByRole("textbox", { name: "Nominal target" }).fill("Rp5.000.000");
  await chooseSelectOption(page, "Mata uang", "IDR"); await chooseSelectOption(page, "Akun terkait (opsional)", "acc-bca"); await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("heading", { name: "Dana laptop" })).toBeVisible(); await shot(page, "targets-390.png"); await accessible(page);
  const before = await data(page); const balanceBefore = accountBalance(before.accounts.find((item) => item.id === "acc-bca")!, before.transactions);
  await page.getByRole("button", { name: "Tambah setoran" }).last().click(); await accessible(page); await page.getByRole("textbox", { name: "Nominal setoran" }).fill("Rp500.000"); await page.getByRole("button", { name: "Simpan setoran" }).click();
  await expect(page.getByRole("progressbar", { name: /Dana laptop/ })).toHaveAttribute("aria-valuenow", "10");
  const after = await data(page); expect(after.goalContributions.filter((item) => item.goalId === after.goals.find((goal) => goal.name === "Dana laptop")?.id)).toHaveLength(1);
  expect(after.transactions).toHaveLength(before.transactions.length);
  expect(accountBalance(after.accounts.find((item) => item.id === "acc-bca")!, after.transactions)).toBe(balanceBefore);
});

test("laporan berubah menurut periode dan akun, transfer tidak masuk arus kas", async ({ page }) => {
  await setup(page); const fixture = createDemoData("2026-12-08");
  fixture.transactions = [];
  fixture.transactions.push({ id: "phase10-income", accountId: "acc-bca", type: "income", amountMinor: 700_000, currency: "IDR", date: "2026-12-03", createdAt: "2026-12-03T00:00:00.000Z", merchant: "Gaji", categoryId: "inc-salary", note: "" });
  fixture.transactions.push({ id: "phase10-expense", accountId: "acc-bca", type: "expense", amountMinor: 210_000, currency: "IDR", date: "2026-12-04", createdAt: "2026-12-04T00:00:00.000Z", merchant: "Belanja", categoryId: "exp-dining", note: "" });
  fixture.transactions.push({ id: "phase10-transfer", accountId: "acc-bca", type: "transfer", amountMinor: 900_000, currency: "IDR", date: "2026-12-03", createdAt: "2026-12-03T00:00:00.000Z", merchant: "Transfer", categoryId: null, note: "", fromAccountId: "acc-bca", toAccountId: "acc-mandiri" });
  await page.evaluate((value) => localStorage.setItem("flowt:data:v2", JSON.stringify(value)), fixture); await page.goto("/reports?month=2026-12");
  await expect(page.getByRole("region", { name: "Arus kas bersih" }).getByText("Rp700.000", { exact: true }).first()).toBeVisible(); await expect(page.locator(".recharts-bar-rectangle").last()).toBeVisible(); await shot(page, "report-390.png"); await accessible(page);
  await expect(page.getByRole("region", { name: "Arus kas bersih" })).toContainText("Rp490.000");
  await chooseSelectOption(page, "Akun", "acc-wise"); await expect(page.getByText("Belum ada transaksi")).toBeVisible();
  await chooseSelectOption(page, "Akun", "acc-bca"); await expect(page.getByRole("region", { name: "Arus kas bersih" }).getByText("Rp700.000", { exact: true }).first()).toBeVisible();
  await chooseSelectOption(page, "Periode", "custom");
  await expect(page.getByLabel("Dari")).toHaveAttribute("data-date-value", "2026-12-01");
  await chooseDate(page, "Sampai", "2026-12-02"); await expect(page.getByText("Belum ada transaksi")).toBeVisible();
  await chooseSelectOption(page, "Periode", "month");
  await chooseMonth(page, "Bulan", "2026-11"); await expect(page.getByText("Belum ada transaksi")).toBeVisible();
  for (const width of [360, 768]) { await page.setViewportSize({ width, height: 844 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0); }
  for (const route of ["/bills", "/targets"]) { await page.goto(route); for (const width of [360, 768]) { await page.setViewportSize({ width, height: 844 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0); } }
});
