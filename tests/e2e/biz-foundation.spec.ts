import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve("docs/design/biz2/after/step7/regression");

async function loginDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function createWorkspace(page: Page, name = "Studio Contoh", mode: "simple" | "accounting" = "simple") {
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill(name);
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("1.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page).toHaveURL(/\/biz\/biz-/);
  const id = new URL(page.url()).pathname.split("/")[2] ?? "";
  if (mode === "accounting") {
    await page.goto(`/biz/${id}/settings`);
    await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi", exact: true }).click();
    await page.getByRole("button", { name: "Simpan mode" }).click();
    await expect(page.getByRole("status")).toHaveText("Pengaturan bisnis disimpan.");
  }
  return id;
}

async function chooseOptionAt(page: Page, label: string, index: number) {
  await page.getByRole("button", { name: label }).click();
  await page.getByRole("option").nth(index).click();
}

test("F1 wizard creates an isolated business workspace and responsive captures", async ({ page }) => {
  test.setTimeout(60_000);
  await mkdir(evidence, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/biz/new");
  await expect(page.getByRole("heading", { name: "Mulai ruang kerja bisnis" })).toBeVisible();
  await page.getByLabel("Nama usaha").fill("Studio Uji F1");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Jasa").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Belum tahu").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("1.250.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.screenshot({ path: resolve(evidence, "wizard-summary-390.png"), animations: "disabled" });
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page).toHaveURL(/\/biz\/biz-/);
  await expect(page.getByRole("button", { name: /Ganti mode/ })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"));
  expect(saved.workspaces).toHaveLength(1);
  expect(saved.workspaces[0].name).toBe("Studio Uji F1");
  expect(saved.journalsByWorkspace[saved.activeWorkspaceId][0].lines[0].debitMinor).toBe(1_250_000);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto(`/biz/${saved.activeWorkspaceId}`);
    await page.screenshot({ path: resolve(evidence, `home-${viewport.width}.png`), animations: "disabled" });
    const homeAudit = await new AxeBuilder({ page }).analyze();
    expect(homeAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  }
});

test("F12 workspace switch persists and deep links resolve after reload", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Bisnis Asal");
  await page.goto(`/biz/${id}`);
  const trigger = page.getByRole("button", { name: /Ganti mode/ });
  await trigger.click();
  await expect(page.getByRole("menuitemradio", { name: "Flowt", exact: true })).toHaveAttribute("aria-checked", "false");
  await expect(page.getByRole("menuitemradio", { name: "Flowt for Business", exact: true })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("menuitemradio")).toHaveCount(2);
  await expect(page.getByRole("menuitemradio", { name: "Flowt for Business", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("menuitemradio", { name: "Flowt", exact: true }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.getByRole("button", { name: /Ganti mode/ }).click();
  await page.getByRole("menuitemradio", { name: "Flowt for Business", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/biz/${id}$`));
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`/biz/${id}$`));
});

test("F13 empty list, demo seed, and clear business data are available", async ({ page }) => {
  const listEvidence = resolve("docs/design/biz2/after/step4");
  await mkdir(listEvidence, { recursive: true });
  await loginDemo(page);
  const id = await createWorkspace(page, "Bisnis Kosong");
  await page.goto(`/biz/${id}/sales`);
  await expect(page.getByRole("heading", { name: "Belum ada faktur" })).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "sales-empty-390.png"), animations: "disabled" });
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("button", { name: "Isi data awal" }).click();
  await expect(page.getByRole("status")).toHaveText("Data awal dimuat.");
  await page.goto("/biz/biz-kopi-senja/sales");
  await expect(page.getByText("Pesanan Catering").first()).toBeVisible();
  await page.getByLabel("Cari pelanggan").fill("Tidak ditemukan");
  await expect(page.getByRole("heading", { name: "Tidak ada faktur yang cocok" })).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "sales-no-results-390.png"), animations: "disabled" });
  await page.goto(`/biz/${id}/settings`);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Kosongkan", exact: true }).click();
  expect(await page.evaluate(() => localStorage.getItem("flowt:biz:v1"))).toBeNull();
  await expect(page).toHaveURL(/\/home$/);
});

test("Corrupt business storage stays intact and exposes a retry state", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Snapshot Rusak");
  await page.evaluate(() => localStorage.setItem("flowt:biz:v1", "not-json"));
  await page.goto(`/biz/${id}/sales`);
  await expect(page.getByText("Halaman belum dapat dimuat.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Coba lagi" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("flowt:biz:v1"))).toBe("not-json");
  await page.screenshot({ path: resolve(evidence, "business-error-390.png"), animations: "disabled" });
});

test("F2 cash sale and F3 invoice issue, partial payment, and settlement post balanced journals", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Penjualan");
  await page.goto(`/biz/${id}/sales/quick`);
  await page.getByLabel("Nominal").fill("175.000");
  await page.getByRole("button", { name: "Simpan penjualan", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/biz/${id}$`));
  await expect(page.getByText("Rp175.000").first()).toBeVisible();

  await page.goto(`/biz/${id}/sales/new`);
  await page.getByLabel("Pelanggan atau pemasok").fill("Klien Tes");
  await page.getByLabel("Nominal").fill("700.000");
  await page.getByRole("button", { name: "Terbitkan faktur", exact: true }).click();
  await page.getByRole("link", { name: /Klien Tes/ }).click();
  await page.getByRole("button", { name: "Terbitkan faktur" }).click();
  await page.getByLabel("Nominal").fill("300.000");
  await page.getByRole("button", { name: "Terima pembayaran" }).click();
  await page.getByLabel("Nominal").fill("400.000");
  await page.getByRole("button", { name: "Terima pembayaran" }).click();
  await expect(page.getByText("Lunas", { exact: true }).last()).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"));
  const journals = saved.journalsByWorkspace[id];
  expect(journals.length).toBe(5);
  expect(journals.every((journal: { lines: { debitMinor: number; creditMinor: number }[] }) => journal.lines.reduce((sum, line) => sum + line.debitMinor, 0) === journal.lines.reduce((sum, line) => sum + line.creditMinor, 0))).toBe(true);
});

test("F9 locked period blocks posting; F14 English and F15 accounting mode persist", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Mode");
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi", exact: true }).click();
  const today = await page.evaluate(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
  await page.getByRole("button", { name: "Periode dikunci sampai" }).click();
  await page.getByRole("button", { name: "Hari ini" }).click();
  await page.getByRole("button", { name: "Simpan mode" }).click();
  await expect(page.getByRole("status")).toHaveText("Pengaturan bisnis disimpan.");
  await page.screenshot({ path: resolve(evidence, "settings-accounting-390.png"), animations: "disabled" });
  await page.goto(`/biz/${id}/accounting/periods`);
  await expect(page.getByText(`Periode dikunci sampai: ${today}`)).toBeVisible();
  await page.goto(`/biz/${id}/sales/quick`);
  await page.getByLabel("Nominal").fill("100.000");
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("Periode ini dikunci");

  await page.evaluate(() => { document.cookie = "flowt-locale=en; path=/"; });
  await page.goto(`/biz/${id}`);
  await expect(page.getByRole("region", { name: "Business overview" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Switch mode/ })).toBeVisible();
});

test("F4 overdue follow-up, F6 bill settlement, F8 report source, and F10 read-only invite work", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Layanan");
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi", exact: true }).click();
  await page.getByRole("button", { name: "Simpan mode" }).click();
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("button", { name: "Isi data awal" }).click();
  await page.goto("/biz/biz-studio-lentera/sales");
  await expect(page.locator("li").filter({ hasText: "PT Ruang Karya" }).getByText("Terlambat")).toBeVisible();

  await page.goto(`/biz/${id}/purchases/new`);
  await page.getByLabel("Pelanggan atau pemasok").fill("Pemasok Uji");
  await page.getByLabel("Nominal").fill("95.000");
  await page.getByRole("button", { name: "Simpan tagihan", exact: true }).click();
  await page.getByRole("button", { name: "Bayar", exact: true }).click();
  await expect(page.locator(".biz-status--success").filter({ hasText: /^Lunas$/ })).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "purchases-paid-390.png"), animations: "disabled" });
  await page.goto(`/biz/${id}/reports`);
  await expect(page.getByRole("link", { name: /Laba rugi/ })).toBeVisible();
  const reportAudit = await new AxeBuilder({ page }).analyze();
  expect(reportAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  for (const width of [390, 360, 768]) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 844 });
    await page.screenshot({ path: resolve(evidence, `reports-${width}.png`), animations: "disabled" });
  }
  await page.getByRole("link", { name: /Laba rugi/ }).click();
  await expect(page.getByRole("heading", { name: "Laba rugi" })).toBeVisible();
  const reportDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh CSV" }).click();
  expect((await reportDownload).suggestedFilename()).toBe("flowt-profit-loss.csv");
  await page.getByRole("link", { name: "Buka jurnal sumber" }).click();
  await expect(page.getByRole("heading", { name: "Jurnal" })).toBeVisible();

  await page.goto(`/biz/${id}/ai`);
  await page.getByLabel("Tanyakan tentang catatan bisnis").fill("Berapa laba usaha?");
  await page.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(page.getByRole("log")).toContainText("Dari jurnal yang tercatat, laba bersih");
  await page.goto(`/biz/${id}/team`);
  await page.getByLabel("Email anggota").fill("pembaca@example.id");
  await page.getByRole("button", { name: "Buat undangan" }).click();
  await expect(page.getByText("pembaca@example.id")).toBeVisible();
  await expect(page.getByText("Ditolak")).toBeVisible();
});

test("F5 local receipt filename stays with the business expense journal", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Nota");
  await page.goto(`/biz/${id}/expenses/new`);
  await page.getByLabel("Nominal").fill("42.500");
  await page.getByLabel("Lampiran (nama berkas saja)").setInputFiles({ name: "nota-operasional.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff]) });
  await page.getByRole("button", { name: "Simpan biaya", exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"));
  const journal = saved.journalsByWorkspace[id].at(-1);
  expect(journal.receiptName).toBe("nota-operasional.jpg");
  expect(journal.lines.reduce((sum: number, line: { debitMinor: number }) => sum + line.debitMinor, 0)).toBe(42_500);
});

test("F7 links an owner contribution to Personal and Business without counting it as income", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Modal");
  await page.goto(`/biz/${id}/owner-flow`);
  await chooseOptionAt(page, "Akun Pribadi", 1);
  await page.getByLabel("Nominal").fill("75.000");
  await page.getByRole("button", { name: "Catat arus pemilik" }).click();
  await expect(page.getByRole("status")).toHaveText("Arus pemilik tersimpan di kedua workspace.");
  await page.getByRole("group", { name: "Setoran modal / prive" }).getByRole("button", { name: "Prive", exact: true }).click();
  await page.getByLabel("Nominal").fill("25.000");
  await page.getByRole("button", { name: "Catat arus pemilik" }).click();
  await expect(page.getByRole("status")).toHaveText("Arus pemilik tersimpan di kedua workspace.");
  const { personal, business } = await page.evaluate(() => ({
    personal: JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"),
    business: JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"),
  }));
  const personalContribution = personal.transactions.find((item: { ownerFlow?: string }) => item.ownerFlow === "contribution");
  const businessContribution = business.journalsByWorkspace[id].find((item: { sourceEvent: string; id: string }) => item.sourceEvent === "owner_contribution" && item.id.endsWith(":business"));
  const personalWithdrawal = personal.transactions.find((item: { ownerFlow?: string }) => item.ownerFlow === "withdrawal");
  const businessWithdrawal = business.journalsByWorkspace[id].find((item: { sourceEvent: string; id: string }) => item.sourceEvent === "owner_withdrawal" && item.id.endsWith(":business"));
  expect(personalContribution.amountMinor).toBe(75_000);
  expect(personalContribution.ownerFlowId).toBe(businessContribution.id.replace(":business", ""));
  expect(businessContribution.lines[0].debitMinor).toBe(75_000);
  expect(personalWithdrawal.amountMinor).toBe(25_000);
  expect(personalWithdrawal.ownerFlowId).toBe(businessWithdrawal.id.replace(":business", ""));
});

test("F11 moves a Personal transaction into a confirmed Business journal once", async ({ page }) => {
  const moveEvidence = resolve("docs/design/biz2/after/step5");
  await mkdir(moveEvidence, { recursive: true });
  await loginDemo(page);
  const id = await createWorkspace(page, "Usaha Pindahan");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/biz/${id}/move`);
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.getByRole("button", { name: "Pindahkan sebagai draf" }).first().click();
  await expect(page.getByRole("status")).toHaveText("Draf pindahan dibuat.");
  await page.screenshot({ path: resolve(moveEvidence, "move-draft-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Konfirmasi ke jurnal bisnis" }).click();
  await expect(page.getByRole("status")).toHaveText("Transaksi masuk ke jurnal bisnis.");
  const { personal, business } = await page.evaluate(() => ({
    personal: JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"),
    business: JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"),
  }));
  const moveDraft = business.movedDraftsByWorkspace[id][0];
  const movedSource = personal.transactions.find((item: { id: string }) => item.id === moveDraft.sourceTransactionId);
  expect(movedSource.movedToWorkspaceId).toBe(id);
  expect(moveDraft.status).toBe("confirmed");
  expect(business.journalsByWorkspace[id].filter((item: { sourceEvent: string }) => item.sourceEvent === "moved_personal_transaction")).toHaveLength(1);
  await page.screenshot({ path: resolve(moveEvidence, "move-confirmed-390.png"), animations: "disabled" });
});

test("Contacts, products, cash accounts, chart of accounts, and reversal are usable", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Studio Data", "accounting");
  await page.goto(`/biz/${id}/contacts`);
  await page.getByRole("button", { name: "Tambah kontak" }).click();
  await page.getByLabel("Nama kontak").fill("Klien Baru");
  await page.getByLabel("Email").fill("klien@example.id");
  await page.getByRole("dialog").getByRole("button", { name: "Tambah kontak" }).click();
  await expect(page.getByText("Klien Baru")).toBeVisible();
  await page.getByRole("link", { name: "Klien Baru" }).click();
  await expect(page.getByText("Piutang usaha")).toBeVisible();
  await page.goto(`/biz/${id}/contacts`);
  await page.goto(`/biz/${id}/items`);
  await page.getByRole("button", { name: "Tambah produk atau jasa" }).click();
  await page.getByLabel("Nama produk atau jasa").fill("Desain Logo");
  await page.getByLabel("Harga satuan").fill("500.000");
  await page.getByRole("dialog").getByRole("button", { name: "Tambah produk atau jasa" }).click();
  await expect(page.getByText("Desain Logo")).toBeVisible();
  await page.goto(`/biz/${id}/cash`);
  await expect(page.getByRole("heading", { name: "Kas & Bank" })).toBeVisible();
  await expect(page.getByText("Rp1.000.000").first()).toBeVisible();
  await page.goto(`/biz/${id}/accounting/coa`);
  await expect(page.getByRole("heading", { name: "Bagan Akun" }).last()).toBeVisible();
  await page.goto(`/biz/${id}/accounting/journal`);
  await page.getByRole("button", { name: "Buat jurnal pembalik" }).first().click();
  await expect(page.getByRole("status")).toHaveText("Jurnal pembalik dibuat.");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}"));
  const journals = saved.journalsByWorkspace[id];
  expect(journals.at(-1).reversalOf).toBe(journals[0].id);
  expect(journals.filter((journal: { reversalOf?: string }) => journal.reversalOf === journals[0].id)).toHaveLength(1);
});

test("Manual journal stays disabled until debit and credit balance", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Studio Jurnal Manual");
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi", exact: true }).click();
  await page.getByRole("button", { name: "Simpan mode" }).click();
  await page.goto(`/biz/${id}/accounting/journal/new`);
  await page.getByLabel("Keterangan").fill("Penyesuaian saldo awal");
  await page.getByLabel("Debit · Nominal").fill("80.000");
  await page.getByLabel("Kredit · Nominal").fill("75.000");
  await expect(page.getByRole("button", { name: "Simpan jurnal" })).toBeDisabled();
  await page.getByLabel("Kredit · Nominal").fill("80.000");
  await expect(page.getByRole("status")).toContainText("Seimbang");
  await page.getByRole("button", { name: "Simpan jurnal" }).click();
  await expect(page).toHaveURL(new RegExp(`/biz/${id}/accounting/journal$`));
  await expect(page.getByText("Penyesuaian saldo awal")).toBeVisible();
});

test("Business expense form fits a 360px viewport", async ({ page }) => {
  await loginDemo(page);
  const id = await createWorkspace(page, "Studio Audit Tampilan");
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("button", { name: "Isi data awal" }).click();
  await expect(page.getByRole("status")).toHaveText("Data awal dimuat.");
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/biz/biz-studio-lentera/expenses/new");
  const overflow = await page.evaluate(() => ({ innerWidth: window.innerWidth, visualWidth: window.visualViewport?.width, root: document.documentElement.scrollWidth, body: document.body.scrollWidth, elements: [...document.querySelectorAll<HTMLElement>("body,body *,#biz-main,.business-shell-grid,.business-shell-grid > div,main.flowt-page")]
    .map((element) => { const rect = element.getBoundingClientRect(), style = getComputedStyle(element); return { tag: element.tagName, id: element.id, className: String(element.className), text: element.innerText?.slice(0, 48), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), cssWidth: style.width, minWidth: style.minWidth, scroll: element.scrollWidth, client: element.clientWidth }; })
    .sort((a, b) => b.right - a.right)
    .slice(0, 8) }));
  expect(overflow.root, `overflow details: ${JSON.stringify(overflow)}`).toBeLessThanOrEqual(360);
});

test("BIZ routes are readable and responsive with evidence at key widths", async ({ page }) => {
  test.setTimeout(600_000);
  const coverage = resolve(process.env.BIZ1_CAPTURE_DIR ?? "docs/design/biz1/after/matrix");
  const matrixState = process.env.BIZ3_MATRIX_STATE ?? "running";
  await mkdir(coverage, { recursive: true });
  await loginDemo(page);
  const id = await createWorkspace(page, "Studio Audit Tampilan");
  if (matrixState !== "new") {
    await page.goto(`/biz/${id}/settings`);
    await page.getByRole("button", { name: "Isi data awal" }).click();
    await expect(page.getByRole("status")).toHaveText("Data awal dimuat.");
  }
  const demoId = matrixState === "new" ? id : "biz-studio-lentera";
  if (matrixState === "dense") {
    await page.goto(`/biz/${demoId}`);
    await page.evaluate((workspaceId) => {
      const dataset = JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}") as Record<string, unknown>;
      const workspaces = dataset.workspaces as Array<{ id: string; name: string; profile: { name: string } }>;
      const workspace = workspaces.find((item) => item.id === workspaceId);
      if (!workspace) throw new Error("Dense matrix workspace missing");
      workspace.name = "Studio Lentera Usaha Dengan Nama Sangat Panjang Untuk Uji Tata Letak";
      workspace.profile.name = workspace.name;
      for (const key of ["invoicesByWorkspace", "billsByWorkspace"] as const) {
        const recordsByWorkspace = dataset[key] as Record<string, Array<Record<string, unknown>>>;
        const records = recordsByWorkspace[workspaceId] ?? [];
        recordsByWorkspace[workspaceId] = Array.from({ length: records.length * 10 }, (_, index) => {
          const original = records[index % records.length] ?? {};
          return { ...original, id: `matrix-${key}-${index}`, contactName: `Nama Mitra Panjang ${String(index).padStart(3, "0")} Sentosa Nusantara`, totalMinor: 999_999_999_999, paidMinor: 0 };
        });
      }
      localStorage.setItem("flowt:biz:v1", JSON.stringify(dataset));
    }, demoId);
  }
  const routeIds = await page.evaluate((workspaceId) => {
    const dataset = JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}") as {
      invoicesByWorkspace?: Record<string, Array<{ id: string }>>;
      billsByWorkspace?: Record<string, Array<{ id: string }>>;
      contactsByWorkspace?: Record<string, Array<{ id: string }>>;
    };
    return {
      invoice: dataset.invoicesByWorkspace?.[workspaceId]?.[0]?.id,
      bill: dataset.billsByWorkspace?.[workspaceId]?.[0]?.id,
      contact: dataset.contactsByWorkspace?.[workspaceId]?.[0]?.id,
    };
  }, demoId);
  const routes = [
    ["new", "/biz/new"], ["home", `/biz/${demoId}`], ["sales", `/biz/${demoId}/sales`], ["invoice-new", `/biz/${demoId}/sales/new`],
    ["quick-sale", `/biz/${demoId}/sales/quick`], ["invoice-detail", `/biz/${demoId}/sales/${routeIds.invoice ?? `${demoId}:overdue`}`], ["recurring", `/biz/${demoId}/sales/recurring`],
    ["purchases", `/biz/${demoId}/purchases`], ["bill-new", `/biz/${demoId}/purchases/new`], ["bill-detail", `/biz/${demoId}/purchases/${routeIds.bill ?? `${demoId}:bill-current`}`],
    ["expense-new", `/biz/${demoId}/expenses/new`], ["cash", `/biz/${demoId}/cash`], ["cash-reconcile", `/biz/${demoId}/cash/reconcile`],
    ["contacts", `/biz/${demoId}/contacts`], ["contact-detail", `/biz/${demoId}/contacts/${routeIds.contact ?? `${demoId}:customer`}`], ["items", `/biz/${demoId}/items`],
    ["reports", `/biz/${demoId}/reports`], ["report-profit-loss", `/biz/${demoId}/reports/profit-loss`], ["report-position", `/biz/${demoId}/reports/position`],
    ["report-cash-flow", `/biz/${demoId}/reports/cash-flow`], ["report-receivable", `/biz/${demoId}/reports/receivable-aging`], ["report-payable", `/biz/${demoId}/reports/payable-aging`],
    ["report-expenses", `/biz/${demoId}/reports/expenses`], ["journal", `/biz/${demoId}/accounting/journal`], ["journal-new", `/biz/${demoId}/accounting/journal/new`],
    ["coa", `/biz/${demoId}/accounting/coa`], ["periods", `/biz/${demoId}/accounting/periods`], ["tax", `/biz/${demoId}/tax`], ["assistant", `/biz/${demoId}/ai`],
    ["assistant-review", `/biz/${demoId}/ai/review`], ["team", `/biz/${demoId}/team`], ["plan", `/biz/${demoId}/plan`], ["shared", `/biz/${demoId}/shared`],
    ["budget", `/biz/${demoId}/budget`], ["owner-flow", `/biz/${demoId}/owner-flow`], ["move", `/biz/${demoId}/move`], ["settings", `/biz/${demoId}/settings`], ["more", `/biz/${demoId}/more`],
  ] as const;
  const widths = [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }];
  for (const locale of ["id", "en"] as const) {
    await page.context().clearCookies();
    await page.goto("/home");
    await page.evaluate((lang) => { document.cookie = `flowt-locale=${lang}; path=/`; }, locale);
    for (const [name, path] of routes) {
      for (const viewport of widths) {
        await page.setViewportSize(viewport);
        await page.goto(path);
        await expect(name === "new" ? page.getByRole("main") : name.startsWith("assistant") ? page.locator(".biz-assistant-chat") : page.locator("#biz-main")).toBeVisible();
        await expect(page.getByRole("heading").first()).toBeVisible();
        if (matrixState !== "new" && (name === "journal" || name === "report-profit-loss")) {
          await expect(page.getByText("sales_invoice", { exact: false })).toHaveCount(0);
          await expect(page.getByText(locale === "id" ? "Penjualan dengan faktur" : "Invoice sale").first()).toBeVisible();
        }
        const overflow = await page.evaluate(() => ({ innerWidth: window.innerWidth, root: document.documentElement.scrollWidth, elements: [...document.querySelectorAll<HTMLElement>("body *")].map((element) => { const rect = element.getBoundingClientRect(); return { tag: element.tagName, className: String(element.className), text: element.innerText?.slice(0, 40), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) }; }).sort((a, b) => b.right - a.right).slice(0, 5) }));
        expect(overflow.root > overflow.innerWidth, `${name} overflow ${viewport.width}px (${locale}): ${JSON.stringify(overflow)}`).toBe(false);
        if (viewport.width === 390) {
          const audit = await new AxeBuilder({ page }).analyze();
          expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious"), `${name} axe (${locale})`).toEqual([]);
        }
        await page.screenshot({ path: resolve(coverage, locale, `${name}-${viewport.width}.png`), animations: "disabled", fullPage: true });
      }
    }
  }
  await page.goto(`/biz/${demoId}?lang=xx`);
  await expect(page.locator("body")).toContainText("⟦");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const animationDuration = await page.locator("main").evaluate((element) => Number.parseFloat(getComputedStyle(element).animationDuration));
  expect(Number.isNaN(animationDuration) || animationDuration <= 0.01).toBe(true);
});
