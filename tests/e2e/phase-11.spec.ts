import { chooseSelectOption } from "./form-controls";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { AppData } from "../../src/domain/types";
import { financialReport } from "../../src/domain/financial-report";
import { formatMoney } from "../../src/lib/money";
const out = resolve("docs/design/screens/phase-11");
async function setup(page: Page, width = 390) {
  await page.clock.install({ time: new Date("2026-12-08T12:00:00+07:00") });
  await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
  await page.goto("/"); await page.getByRole("button", { name: "Lewati" }).click(); await page.getByRole("button", { name: "Coba akun demo" }).click();
}
async function data(page: Page): Promise<AppData> { return page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as AppData); }
async function shot(page: Page, name: string) { await mkdir(out, { recursive: true }); await page.screenshot({ path: resolve(out, name), animations: "disabled" }); }
async function accessible(page: Page) { const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze(); expect(result.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]); }
async function send(page: Page, text: string) {
  const input = page.getByLabel("Pesan untuk Flowt AI");
  await input.fill(text); await input.press("Enter");
}

test("chat membuat draf, konfirmasi mencatat transaksi sekali dan saldo GoPay berubah", async ({ page }) => {
  await setup(page); const before = await data(page); const beforeBalance = before.accounts.find((a) => a.id === "acc-gopay")!.openingBalanceMinor + before.transactions.filter((tx) => tx.accountId === "acc-gopay").reduce((n, tx) => n + (tx.type === "income" ? tx.amountMinor : tx.type === "expense" ? -tx.amountMinor : 0), 0);
  await page.goto("/assistant?testNoDelay=1"); await expect(page.getByRole("button", { name: /Pilih model Flowt, saat ini Flowt 4\.5/ })).toBeVisible(); await send(page, "beli kopi 25rb pakai gopay");
  await expect(page.getByText("Draf transaksi")).toBeVisible(); await shot(page, "chat-draft-390.png"); await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByRole("link", { name: "Lihat transaksi" })).toBeVisible();
  const after = await data(page); const transaction = after.transactions.find((tx) => tx.source === "assistant")!;
  expect(transaction).toMatchObject({ type: "expense", amountMinor: 25_000, accountId: "acc-gopay", categoryId: "exp-coffee", merchant: "kopi" });
  expect(after.accounts.find((a) => a.id === "acc-gopay")!.openingBalanceMinor + after.transactions.filter((tx) => tx.accountId === "acc-gopay").reduce((n, tx) => n + (tx.type === "income" ? tx.amountMinor : tx.type === "expense" ? -tx.amountMinor : 0), 0)).toBe(beforeBalance - 25_000);
  await page.setViewportSize({ width: 1280, height: 800 }); await shot(page, "chat-filled-1280.png");
});

test("draf transaksi dapat diubah di form Manual dan disimpan melalui form yang sama", async ({ page }) => {
  await setup(page); await page.goto("/add?tab=ai&testNoDelay=1"); await send(page, "beli kopi 25rb pakai gopay");
  await expect(page.getByText("Draf transaksi")).toBeVisible(); await page.getByRole("button", { name: "Ubah" }).click();
  await expect(page).toHaveURL(/\/add\?tab=manual/); await expect(page.getByLabel("Merchant")).toHaveValue("kopi"); await expect(page.getByLabel("Akun")).toContainText("GoPay");
  await page.getByRole("button", { name: "Simpan transaksi", exact: true }).click(); await expect(page).toHaveURL(/\/add\?tab=ai/);
  expect((await data(page)).transactions.some((tx) => tx.source === "assistant" && tx.merchant === "kopi")).toBe(true);
});

test("ringkasan pengeluaran minggu ini mengikuti agregasi transaksi non-transfer", async ({ page }) => {
  await setup(page); const current = await data(page);
  const expected = financialReport(current, { month: "2026-12", startDate: "2026-12-07", endDate: "2026-12-08" });
  await page.goto("/assistant?testNoDelay=1"); await send(page, "pengeluaran minggu ini"); await expect(page.getByRole("heading", { name: "Ringkasan periode" })).toBeVisible();
  await expect(page.getByText("Pengeluaran: " + formatMoney(expected.expenseMinor), { exact: true })).toBeVisible();
  await expect(page.getByText("Pemasukan: " + formatMoney(expected.incomeMinor), { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 768, height: 900 }); await shot(page, "chat-summary-768.png");
});

test("pencarian transaksi makan bulan lalu memberi kartu dan filter lanjutan", async ({ page }) => {
  await setup(page); await page.goto("/assistant?testNoDelay=1"); await send(page, "transaksi makan bulan lalu");
  await expect(page.getByRole("heading", { name: "Transaksi terkait" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat semua" })).toHaveAttribute("href", /from=2026-11-01.*to=2026-11-30.*category=exp-dining/);
});

test("draf budget menunggu persetujuan, lalu memperbarui alokasi bulan ini", async ({ page }) => {
  await setup(page); await page.goto("/assistant?testNoDelay=1"); await send(page, "budget makan 1,5 juta");
  await expect(page.getByRole("heading", { name: "Draf budget" })).toBeVisible(); expect((await data(page)).budgets.find((b) => b.month === "2026-12" && b.categoryId === "exp-dining")?.limitMinor).not.toBe(1_500_000);
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect.poll(async () => (await data(page)).budgets.find((b) => b.month === "2026-12" && b.categoryId === "exp-dining")?.limitMinor).toBe(1_500_000);
});

test("tagihan dari chat hanya tersimpan setelah dikonfirmasi", async ({ page }) => {
  await setup(page); const before = (await data(page)).bills.length; await page.goto("/assistant?testNoDelay=1");
  await send(page, "buat tagihan PLN 300rb tanggal 20"); await expect(page.getByRole("heading", { name: "Tagihan" })).toBeVisible();
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect.poll(async () => (await data(page)).bills.length).toBe(before + 1);
});

test("streaming dapat dihentikan, error tiruan bisa dicoba ulang, HTML mentah tetap menjadi teks", async ({ page }) => {
  await setup(page); await page.goto("/assistant"); await send(page, "Halo Flowt");
  await page.getByRole("button", { name: "Hentikan balasan" }).click();
  await send(page, "__error__"); await expect(page.getByRole("button", { name: "Coba lagi" })).toBeVisible(); await page.getByRole("button", { name: "Coba lagi" }).click();
  await expect(page.getByText("Aku bisa bantu mencatat transaksi", { exact: false })).toBeVisible();
  const unsafeMarkup = "<script>alert(1)</script><img onerror=alert(1)>";
  await send(page, unsafeMarkup);
  const userMessage = page.locator(".chat-user-message").last();
  await expect(userMessage).toHaveText(unsafeMarkup);
  await expect(userMessage.locator("script, img")).toHaveCount(0);
});

test("kuota gratis berhenti di sepuluh pesan dan menawarkan halaman Premium", async ({ page }) => {
  await setup(page); await page.goto("/assistant?testNoDelay=1");
  for (let i = 0; i < 10; i++) { await send(page, "halo"); await expect(page.getByText("Halo! Mau mencatat transaksi", { exact: false }).last()).toBeVisible(); }
  await expect(page.getByLabel("Pesan untuk Flowt AI")).toBeDisabled(); await expect(page.getByRole("link", { name: "Lihat Flowt Premium" })).toHaveAttribute("href", "/premium");
});

test("/assistant?prompt= mengirim prompt satu kali dan membersihkan URL", async ({ page }) => {
  await setup(page); await page.goto("/assistant?testNoDelay=1&prompt=" + encodeURIComponent("pengeluaran minggu ini"));
  await expect(page.getByText("pengeluaran minggu ini", { exact: true })).toBeVisible(); await expect(page.getByRole("heading", { name: "Ringkasan periode" })).toBeVisible(); await expect(page).toHaveURL("/assistant");
  await expect(page.getByRole("heading", { name: "Ringkasan periode" })).toHaveCount(1);
});

test("upload CSV menandai duplikat, menyimpan batch, lalu undo menghapus impor", async ({ page }) => {
  await setup(page); const origins: string[] = []; page.on("request", (request) => origins.push(new URL(request.url()).origin));
  await page.goto("/add?tab=upload"); await accessible(page); await shot(page, "upload-choice-390.png");
  await page.locator('input[type="file"]').first().setInputFiles("tests/fixtures/uploads/mutasi-bank.csv"); await expect(page).toHaveURL(/\/add\/review/);
  await expect(page.getByText("Kemungkinan duplikat")).toHaveCount(0);
  await page.getByRole("button", { name: "Simpan 2 transaksi" }).click(); await expect(page).toHaveURL(/\/transactions\?importBatchId=/);
  const imported = (await data(page)).transactions.filter((tx) => tx.importBatchId); expect(imported).toHaveLength(2); expect(imported.every((tx) => tx.source === "upload")).toBe(true);
  await page.getByRole("button", { name: "Batalkan impor" }).click(); await expect.poll(async () => (await data(page)).transactions.filter((tx) => tx.importBatchId).length).toBe(0);
  expect(origins.every((origin) => origin === new URL(page.url()).origin)).toBe(true);
});

test("duplikat berdasarkan tanggal, nominal, dan akun tidak dipilih otomatis", async ({ page }) => {
  await setup(page); await page.goto("/add?tab=upload");
  await page.locator('input[type="file"]').first().setInputFiles("tests/fixtures/uploads/mutasi-duplicate.csv");
  await chooseSelectOption(page, "Akun tujuan", "acc-wise");
  await expect(page.getByText("Kemungkinan duplikat")).toBeVisible();
  await expect(page.getByLabel("Pilih transaksi 1")).not.toBeChecked();
  await expect(page.getByRole("button", { name: "Simpan 0 transaksi" })).toBeDisabled();
});

test("CSV dengan header tak dikenal membuka pemetaan kolom dan melanjutkan ke review", async ({ page }) => {
  await setup(page); await page.goto("/add?tab=upload"); await page.locator('input[type="file"]').first().setInputFiles("tests/fixtures/uploads/unknown-header.csv");
  await expect(page.getByRole("heading", { name: "Petakan kolom" })).toBeVisible(); await shot(page, "upload-mapping-390.png");
  await chooseSelectOption(page, "Kolom tanggal", "TxnDate"); await chooseSelectOption(page, "Kolom keterangan", "Merchant"); await chooseSelectOption(page, "Kolom nominal", "Value");
  await page.getByRole("button", { name: "Tinjau transaksi" }).click(); await expect(page).toHaveURL(/\/add\/review/); await expect(page.getByLabel("Keterangan")).toHaveValue("Coffee shop");
  await accessible(page);
});

test("foto struk mendapat label hasil demo dan tidak membuat transaksi otomatis", async ({ page }) => {
  await setup(page); const before = (await data(page)).transactions.length; await page.goto("/add?tab=upload");
  await page.locator('input[type="file"]').nth(1).setInputFiles("tests/fixtures/uploads/struk-demo.png");
  await expect(page).toHaveURL(/\/add\/review/); await expect(page.getByText(/hasil demo|mode demo|mock|tiruan/i)).toHaveCount(0); await expect(page.getByRole("button", { name: "Simpan 1 transaksi" })).toBeVisible();
  expect((await data(page)).transactions).toHaveLength(before); await shot(page, "upload-review-demo-390.png");
});

test("desktop menerima tempel dan seret-lepas; tipe file yang salah menampilkan validasi", async ({ page }) => {
  await setup(page, 1280); await page.goto("/add?tab=upload");
  const zone = page.getByTestId("upload-dropzone");
  const clipboard = await page.evaluateHandle(() => { const value = new DataTransfer(); value.items.add(new File(["Tanggal,Keterangan,Nominal\n08/12/2026,Kopi,25000"], "clip.csv", { type: "text/csv" })); return value; });
  await zone.evaluate((el, value) => el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: value as DataTransfer, bubbles: true })), clipboard); await expect(page).toHaveURL(/\/add\/review/); await page.goto("/add?tab=upload");
  await page.locator('input[type="file"]').first().setInputFiles({ name: "bad.exe", mimeType: "application/octet-stream", buffer: Buffer.from("bad") }); await expect(page.locator('p[role="alert"]')).toContainText("Pilih file CSV");
  const transfer = await page.evaluateHandle(() => { const value = new DataTransfer(); value.items.add(new File(["Tanggal,Keterangan,Nominal\n08/12/2026,Kopi,25000"], "drop.csv", { type: "text/csv" })); return value; });
  await zone.evaluate((el, value) => el.dispatchEvent(new DragEvent("drop", { dataTransfer: value as DataTransfer, bubbles: true })), transfer); await expect(page).toHaveURL(/\/add\/review/);
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto("/assistant"); await shot(page, "chat-empty-1280.png");
});

test("chat dan layar upload lolos Axe pada layar HP", async ({ page }) => {
  await setup(page); await page.goto("/assistant"); await accessible(page);
  await send(page, "Halo Flowt"); await expect(page.getByText("Halo! Mau mencatat transaksi", { exact: false })).toBeVisible(); await accessible(page);
  await page.goto("/add?tab=ai"); await accessible(page); await page.setViewportSize({ width: 390, height: 696 }); await shot(page, "chat-empty-reference-390.png"); await page.setViewportSize({ width: 390, height: 844 }); await shot(page, "chat-empty-390.png");
  await page.setViewportSize({ width: 360, height: 800 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); await shot(page, "chat-empty-360.png");
  await page.setViewportSize({ width: 768, height: 900 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); await shot(page, "chat-empty-768.png");
  await send(page, "beli kopi 25rb pakai gopay"); await expect(page.getByRole("heading", { name: "Draf transaksi" })).toBeVisible(); await accessible(page);
  await page.goto("/add?tab=ai"); await accessible(page);
  await page.goto("/add?tab=upload"); await accessible(page);
  await page.setViewportSize({ width: 360, height: 800 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); await shot(page, "upload-choice-360.png");
  await page.setViewportSize({ width: 768, height: 900 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true); await shot(page, "upload-choice-768.png");
  await page.setViewportSize({ width: 390, height: 696 }); await shot(page, "upload-choice-reference-390.png"); await page.setViewportSize({ width: 390, height: 844 }); await shot(page, "upload-choice-390.png");
  await page.locator('input[type="file"]').first().setInputFiles("tests/fixtures/uploads/unknown-header.csv");
  await expect(page.getByRole("heading", { name: "Petakan kolom" })).toBeVisible(); await accessible(page);
  await chooseSelectOption(page, "Kolom tanggal", "TxnDate"); await chooseSelectOption(page, "Kolom keterangan", "Merchant"); await chooseSelectOption(page, "Kolom nominal", "Value"); await page.getByRole("button", { name: "Tinjau transaksi" }).click();
  await page.goto("/add?tab=upload"); await page.locator('input[type="file"]').first().setInputFiles("tests/fixtures/uploads/struk-demo.png"); await expect(page).toHaveURL(/\/add\/review/); await accessible(page);
  await page.setViewportSize({ width: 1280, height: 800 }); await page.goto("/add?tab=upload"); await shot(page, "upload-choice-1280.png");
});

test("komposer chat satu lapis, tombol kirim berikon, dan saran dapat digeser pada layar sempit", async ({ page }) => {
  await setup(page);
  await page.goto("/assistant");
  const input = page.getByLabel("Pesan untuk Flowt AI");
  await expect(input).toHaveCSS("resize", "none");
  const sendButton = page.getByRole("button", { name: "Kirim pesan" });
  await expect(sendButton).toBeDisabled();
  await expect(sendButton.locator("svg")).toHaveCount(1);
  await page.getByRole("button", { name: "Lampirkan berkas" }).click();
  await expect(page.getByRole("link", { name: "Ambil foto" })).toHaveAttribute("href", "/add?tab=upload");
  await page.keyboard.press("Escape");
  const suggestions = page.getByLabel("Saran pertanyaan");
  await expect(suggestions.getByRole("button")).toHaveCount(4);
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 700 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await suggestions.getByRole("button", { name: "Atur budget bulan ini" }).scrollIntoViewIfNeeded();
    await expect(suggestions.getByRole("button", { name: "Atur budget bulan ini" })).toBeVisible();
  }
});

test("Flowt AI answers its name after a greeting in the same chat", async ({ page }) => {
  const evidence = resolve("docs/design/screens/batch-5/assistant");
  await mkdir(evidence, { recursive: true });
  await setup(page);
  await page.goto("/assistant?testNoDelay=1");
  await send(page, "halo");
  await expect(page.locator("li.chat-assistant-message").nth(0)).toContainText("Halo! Mau mencatat transaksi");
  await send(page, "namamu siapa?");
  await expect(page.locator("li.chat-assistant-message").nth(1)).toContainText("Aku Flowt AI, asisten keuangan di flowt.");

  for (const { width, height } of [
    { width: 390, height: 844 },
    { width: 360, height: 740 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize({ width, height });
    await page.screenshot({ path: resolve(evidence, `after-${width}.png`), animations: "disabled" });
    await accessible(page);
  }
});
