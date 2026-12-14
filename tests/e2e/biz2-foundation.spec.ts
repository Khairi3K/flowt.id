import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve("docs/design/biz2/after/step1");

async function loginDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function createWorkspace(page: Page, name: string) {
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
  return new URL(page.url()).pathname.split("/")[2] ?? "";
}

test("BIZ-2 mode switcher and shared navigation fit private Home", async ({ page }) => {
  await mkdir(evidence, { recursive: true });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);

  for (const viewport of [
    { width: 360, height: 740 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/home");
    if (viewport.width < 1024) await expect(page.locator(".bottom-nav")).toBeVisible();
    else await expect(page.locator(".bottom-nav")).toBeHidden();
    await page.screenshot({ path: resolve(evidence, `personal-home-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    if (viewport.width === 390) {
      const trigger = page.getByRole("button", { name: /Ganti mode/ });
      await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
      const style = await trigger.evaluate((element) => {
        const css = getComputedStyle(element);
        return { background: css.backgroundColor, border: css.borderWidth, shadow: css.boxShadow, height: element.getBoundingClientRect().height };
      });
      expect(style).toMatchObject({ background: "rgba(0, 0, 0, 0)", border: "0px", shadow: "none" });
      expect(style.height).toBeGreaterThanOrEqual(44);
      await trigger.click();
      const menu = page.getByRole("menu");
      await expect(menu.getByRole("menuitemradio")).toHaveCount(2);
      await expect(page.getByRole("menuitemradio", { name: "Flowt", exact: true })).toHaveAttribute("aria-checked", "true");
      const placement = await page.evaluate(() => {
        const triggerRect = document.querySelector(".brand-switch__trigger")!.getBoundingClientRect();
        const menuRect = document.querySelector(".brand-switch__menu")!.getBoundingClientRect();
        return { leftDelta: Math.abs(triggerRect.left - menuRect.left), topGap: menuRect.top - triggerRect.bottom };
      });
      expect(placement.leftDelta).toBeLessThanOrEqual(1);
      expect(placement.topGap).toBe(8);
      await page.screenshot({ path: resolve(evidence, "mode-menu-390.png"), animations: "disabled" });
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      const addLayout = await page.evaluate(() => {
        const glyph = document.querySelector(".bottom-nav__add-glyph")?.getBoundingClientRect();
        const label = document.querySelector(".bottom-nav__add > span:last-child")?.getBoundingClientRect();
        return glyph && label ? { overlap: glyph.top < label.bottom && glyph.bottom > label.top, gap: label.top - glyph.bottom } : null;
      });
      expect(addLayout).not.toBeNull();
      expect(addLayout?.overlap).toBe(false);
      expect(addLayout?.gap).toBeGreaterThanOrEqual(6);
      const audit = await new AxeBuilder({ page }).analyze();
      expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    }
  }
});

test("Business name opens the workspace picker only when multiple businesses exist", async ({ page }) => {
  await loginDemo(page);
  const first = await createWorkspace(page, "Studio Satu");
  const second = await createWorkspace(page, "Studio Dua");
  await page.goto(`/biz/${first}`);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    await page.getByRole("button", { name: "Studio Satu" }).click();
    await expect(page.getByRole("dialog", { name: "Pilih bisnis" })).toBeVisible();
    if (viewport.width === 390) {
      const audit = await new AxeBuilder({ page }).analyze();
      expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
    }
    await page.screenshot({ path: resolve("docs/design/biz2/after/step1", `business-picker-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    if (viewport.width < 768) await page.keyboard.press("Escape");
    else break;
  }
  await page.getByRole("dialog").getByRole("button", { name: "Studio Dua" }).click();
  await expect(page).toHaveURL(new RegExp(`/biz/${second}$`));
  await expect(page.getByRole("heading", { name: "Studio Dua" })).toBeVisible();
});

test("BIZ-2 reusable business components are visible, responsive, and accessible", async ({ page }) => {
  const components = resolve("docs/design/biz2/after/step2");
  await mkdir(components, { recursive: true });
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/dev/components");
    await expect(page.getByRole("heading", { name: "Flowt for Business" })).toBeVisible();
    await expect(page.getByText("Terlambat", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Ruang Karya", { exact: false }).first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    if (viewport.width === 390) {
      const audit = await new AxeBuilder({ page }).include('section[aria-labelledby="biz-components-title"]').analyze();
      expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    }
    await page.screenshot({ path: resolve(components, `components-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }
});

test("BIZ-2 Home presents new, running, and dense business data", async ({ page }) => {
  test.setTimeout(90_000);
  const homeEvidence = resolve("docs/design/biz2/after/step3");
  await mkdir(homeEvidence, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-14T04:00:00.000Z") });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Studio Lentera Baru");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("10.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page.getByRole("heading", { name: "Studio Lentera Baru" })).toBeVisible();
  const newWorkspaceHref = await page.locator('nav[aria-label="Navigasi utama bisnis"] a').first().getAttribute("href");
  if (!newWorkspaceHref) throw new Error("New business home link is missing.");
  for (const locale of ["id", "en"] as const) {
    await page.evaluate((lang) => { document.cookie = `flowt-locale=${lang}; path=/`; }, locale);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Studio Lentera Baru" })).toBeVisible();
    await expect(page.locator('[data-headline="business-cash-balance"]')).toHaveCount(1);
    await expect(page.locator(".biz-home-content > .biz-home-section")).toHaveCount(4);
    await expect(page.locator(".biz-quick-actions")).toHaveCount(0);
    const zeroCount = await page.getByText(/Rp0\b/).count();
    expect(zeroCount).toBeLessThanOrEqual(2);
    await expect(page.getByText(/demo|biz-studio|2026-\d\d-\d\d/i)).toHaveCount(0);
    const viewportAudit = await new AxeBuilder({ page }).analyze();
    expect(viewportAudit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    await page.screenshot({ path: resolve(homeEvidence, `new-${locale}-390.png`), fullPage: true, animations: "disabled" });
    if (locale === "id") {
      await page.getByRole("button", { name: "7 hari" }).click();
      await expect(page.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "true");
      await page.getByRole("button", { name: "30 hari" }).click();
      await page.getByRole("button", { name: "Tambah", exact: true }).click();
      await expect(page.getByRole("dialog").getByRole("link")).toHaveCount(7);
      await page.getByRole("dialog").getByRole("link", { name: "Tambah kontak" }).click();
      await expect(page).toHaveURL(/\/contacts\?create=1$/);
      await expect(page.getByRole("dialog").getByLabel("Nama kontak")).toBeVisible();
      await page.goto(newWorkspaceHref);
      await page.keyboard.press("Escape");
    }
    for (const viewport of [{ width: 360, height: 740 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(viewport);
      const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
      await page.screenshot({ path: resolve(homeEvidence, `new-${locale}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    }
    await page.setViewportSize({ width: 390, height: 844 });
  }

  const overviewHref = await page.locator('nav[aria-label="Business main navigation"] a').first().getAttribute("href");
  expect(overviewHref).toMatch(/^\/biz\/[^/]+$/);
  const workspaceHref = overviewHref!;
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("button", { name: /Muat data contoh|Load sample data/ }).click();
  await expect(page.getByRole("status")).toHaveText(/Data contoh dimuat\.|Sample data loaded\./);
  await page.evaluate(() => { document.cookie = "flowt-locale=id; path=/"; });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.goto("/biz/biz-studio-lentera");
  await expect(page.getByRole("heading", { name: "Studio Lentera" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Arus kas" })).toBeVisible();
  await expect(page.getByText(/-?Rp0\b/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "7 hari" })).toBeVisible();
  await expect(page.getByRole("button", { name: "30 hari" })).toHaveAttribute("aria-pressed", "true");
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  await page.screenshot({ path: resolve(homeEvidence, "running-id-390.png"), fullPage: true, animations: "disabled" });
  for (const viewport of [{ width: 360, height: 740 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/biz/biz-studio-lentera");
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.screenshot({ path: resolve(homeEvidence, `running-id-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    const raw = localStorage.getItem("flowt:biz:v1");
    if (!raw) return;
    const data = JSON.parse(raw);
    const invoices = data.invoicesByWorkspace["biz-studio-lentera"] ?? [];
    const source = invoices[1] ?? invoices[0];
    if (source) data.invoicesByWorkspace["biz-studio-lentera"] = Array.from({ length: 60 }, (_, index) => ({ ...source, id: `dense-${index}`, dueDate: "2026-11-01", totalMinor: 500_000 + index, paidMinor: 0, contactName: `Pelanggan dengan nama yang sangat panjang ${String(index).padStart(2, "0")}` }));
    localStorage.setItem("flowt:biz:v1", JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Arus kas" })).toBeVisible();
  await expect(page.getByText(/Pelanggan dengan nama yang sangat panjang/).first()).toBeVisible();
  await page.screenshot({ path: resolve(homeEvidence, "dense-id-390.png"), fullPage: true, animations: "disabled" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("BIZ-2 sales and purchases lists support search, counted filters, empty guidance, and payment", async ({ page }) => {
  test.setTimeout(90_000);
  const listEvidence = resolve("docs/design/biz2/after/step4");
  await mkdir(listEvidence, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Kedai Purnama");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("2.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page.getByRole("heading", { name: "Kedai Purnama" })).toBeVisible();
  const workspaceHref = await page.getByRole("navigation", { name: /Navigasi utama bisnis|Business main navigation/ }).locator("a").first().getAttribute("href");
  expect(workspaceHref).toMatch(/^\/biz\/[^/]+$/);

  await page.goto(`${workspaceHref}/sales`);
  await expect(page.getByRole("heading", { name: "Belum ada faktur" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Faktur baru" })).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "sales-empty-id-390.png"), fullPage: true, animations: "disabled" });

  await page.goto(`${workspaceHref}/purchases`);
  await expect(page.getByRole("heading", { name: "Belum ada tagihan" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Catat biaya" })).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "purchases-empty-id-390.png"), fullPage: true, animations: "disabled" });
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("button", { name: "Muat data contoh" }).click();
  await expect(page.getByRole("status")).toHaveText("Data contoh dimuat.");

  await page.goto("/biz/biz-studio-lentera/sales");
  await expect(page.getByRole("group", { name: "Filter faktur" }).getByRole("button", { name: /Terlambat/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Terlambat" })).toBeVisible();
  await page.getByLabel("Cari pelanggan").fill("PT Ruang Karya");
  await expect(page.getByText("PT Ruang Karya").first()).toBeVisible();
  await page.getByRole("button", { name: /Terlambat/ }).click();
  await expect(page.getByRole("button", { name: /Terlambat/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("PT Ruang Karya").first()).toBeVisible();
  await page.getByLabel("Cari pelanggan").fill("tidak ditemukan");
  await expect(page.getByRole("heading", { name: "Tidak ada faktur yang cocok" })).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.screenshot({ path: resolve(listEvidence, "sales-no-results-id-390.png"), fullPage: true, animations: "disabled" });
  await page.getByRole("button", { name: "Hapus filter" }).click();
  await expect(page.getByText(/Rp0\b/)).toHaveCount(0);
  const salesAudit = await new AxeBuilder({ page }).analyze();
  expect(salesAudit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.screenshot({ path: resolve(listEvidence, `sales-running-id-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/biz/biz-studio-lentera/purchases");
  await expect(page.getByRole("group", { name: "Filter tagihan" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Bayar" }).first()).toBeVisible();
  await page.getByLabel("Cari pemasok").fill("Pemasok");
  await expect(page.getByText(/Pemasok/).first()).toBeVisible();
  const purchasesAudit = await new AxeBuilder({ page }).analyze();
  expect(purchasesAudit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.screenshot({ path: resolve(listEvidence, `purchases-running-id-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }
  const billRow = page.locator(".biz-bill-row").filter({ has: page.getByRole("button", { name: "Bayar" }) }).first();
  const billName = await billRow.locator(".biz-list-row__main strong").innerText();
  await billRow.getByRole("button", { name: "Bayar" }).click();
  await expect(page.locator(".biz-bill-row").filter({ hasText: billName }).getByText("Lunas").first()).toBeVisible();

  await page.evaluate(() => { document.cookie = "flowt-locale=en; path=/"; });
  await page.goto("/biz/biz-studio-lentera/sales");
  await expect(page.getByLabel("Search customers")).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "sales-running-en-390.png"), fullPage: true, animations: "disabled" });
  await page.goto("/biz/biz-studio-lentera/purchases");
  await expect(page.getByLabel("Search suppliers")).toBeVisible();
  await page.screenshot({ path: resolve(listEvidence, "purchases-running-en-390.png"), fullPage: true, animations: "disabled" });
});

test("BIZ-2 composers share formatted money input and specific save outcomes", async ({ page }) => {
  test.setTimeout(90_000);
  const composerEvidence = resolve("docs/design/biz2/after/step5");
  await mkdir(composerEvidence, { recursive: true });
  await page.clock.install({ time: new Date("2026-12-14T04:00:00.000Z") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Kedai Purnama");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("2.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page.getByRole("heading", { name: "Kedai Purnama" })).toBeVisible();
  const workspaceHref = await page.getByRole("navigation", { name: /Navigasi utama bisnis|Business main navigation/ }).locator("a").first().getAttribute("href");
  expect(workspaceHref).toMatch(/^\/biz\/[^/]+$/);
  if (!workspaceHref) throw new Error("Business overview link is missing.");
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("button", { name: "Muat data contoh" }).click();
  await expect(page.getByRole("status")).toHaveText("Data contoh dimuat.");

  const screens = [
    { path: "sales/quick", name: "Penjualan tunai", file: "cash-sale", configure: async () => { await page.getByLabel("Nominal").fill("125000"); } },
    { path: "sales/new", name: "Faktur baru", file: "invoice", configure: async () => { await page.getByLabel("Pelanggan atau pemasok").fill("Klien Composer"); await page.getByLabel("Nominal").fill("850000"); } },
    { path: "expenses/new", name: "Catat biaya", file: "expense", configure: async () => { await page.getByLabel("Nominal").fill("245000"); } },
    { path: "purchases/new", name: "Catat biaya", file: "purchase-bill", configure: async () => { await page.getByLabel("Pelanggan atau pemasok").fill("Pemasok Composer"); await page.getByLabel("Nominal").fill("350000"); } },
    { path: "owner-flow", name: "Setoran modal / prive", file: "owner-flow", configure: async () => { await page.getByLabel("Akun Pribadi").click(); await page.getByRole("option").first().click(); await page.getByLabel("Nominal").fill("175000"); } },
    { path: "move", name: "Pindah transaksi", file: "move", configure: async () => {} },
  ];
  for (const screen of screens) {
    for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(viewport);
      await page.goto(`${workspaceHref}/${screen.path}`);
      await expect(page.getByRole("heading", { name: screen.name })).toBeVisible();
      await expect(page.getByRole("heading", { name: screen.name, exact: true })).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      if (viewport.width === 390) {
        await screen.configure();
        if (screen.path !== "move") await expect(page.getByLabel("Nominal")).toHaveValue(/\d{1,3}\.\d{3}/);
        const audit = await new AxeBuilder({ page }).analyze();
        expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
      }
      const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.screenshot({ path: resolve(composerEvidence, `${screen.file}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    }
  }

  await page.evaluate(() => { document.cookie = "flowt-locale=en; path=/"; });
  const englishScreens = [
    { path: "sales/quick", name: "Cash sale", file: "cash-sale-en", configure: async () => { await page.getByLabel("Amount").fill("125000"); } },
    { path: "sales/new", name: "New invoice", file: "invoice-en", configure: async () => { await page.getByLabel("Customer or supplier").fill("English customer"); await page.getByLabel("Amount").fill("850000"); } },
    { path: "expenses/new", name: "Record expense", file: "expense-en", configure: async () => { await page.getByLabel("Amount").fill("245000"); } },
    { path: "purchases/new", name: "Record expense", file: "purchase-bill-en", configure: async () => { await page.getByLabel("Customer or supplier").fill("English supplier"); await page.getByLabel("Amount").fill("350000"); } },
    { path: "owner-flow", name: "Owner contribution / withdrawal", file: "owner-flow-en", configure: async () => { await page.getByLabel("Personal account").click(); await page.getByRole("option").first().click(); await page.getByLabel("Amount").fill("175000"); } },
    { path: "move", name: "Move a transaction", file: "move-en", configure: async () => {} },
  ];
  for (const screen of englishScreens) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${workspaceHref}/${screen.path}`);
    await expect(page.getByRole("heading", { name: screen.name, exact: true })).toHaveCount(1);
    await screen.configure();
    if (screen.path !== "move") await expect(page.getByLabel("Amount")).toHaveValue(/\d{1,3}\.\d{3}/);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.screenshot({ path: resolve(composerEvidence, `${screen.file}-390.png`), fullPage: true, animations: "disabled" });
  }
  await page.evaluate(() => { document.cookie = "flowt-locale=id; path=/"; });

  await page.goto(`${workspaceHref}/sales/quick`);
  await page.getByLabel("Nominal").fill("125000");
  await expect(page.getByLabel("Nominal")).toHaveValue("125.000");
  await page.getByRole("button", { name: "Simpan penjualan", exact: true }).click();
  await expect(page).toHaveURL(workspaceHref);
  await expect(page.getByRole("status")).toHaveText("Penjualan Rp125.000 tersimpan di Kas Usaha.");
  await expect(page.getByText("Rp125.000").first()).toBeVisible();

  await page.goto(`${workspaceHref}/sales/new`);
  await page.getByLabel("Pelanggan atau pemasok").fill("Klien Composer");
  await page.getByLabel("Nominal").fill("850000");
  await expect(page.getByLabel("Nominal")).toHaveValue("850.000");
  await page.getByRole("button", { name: "Terbitkan faktur", exact: true }).click();
  await page.getByRole("link", { name: /Klien Composer/ }).click();
  await page.getByRole("button", { name: "Terbitkan faktur" }).click();
  await expect(page.getByRole("status")).toHaveText("Faktur berhasil diterbitkan.");
  await page.getByLabel("Nominal").fill("150000");
  await expect(page.getByLabel("Nominal")).toHaveValue("150.000");
  await page.getByRole("button", { name: "Terima pembayaran" }).click();
  await expect(page.getByRole("status")).toHaveText("Pembayaran faktur berhasil dicatat.");

  await page.goto(`${workspaceHref}/expenses/new`);
  await page.getByLabel("Nominal").fill("245000");
  await page.getByRole("button", { name: "Simpan biaya", exact: true }).click();
  await expect(page).toHaveURL(workspaceHref);
  await expect(page.getByText("Rp245.000").first()).toBeVisible();

  await page.goto(`${workspaceHref}/purchases/new`);
  await page.getByLabel("Pelanggan atau pemasok").fill("Pemasok Composer");
  await page.getByLabel("Nominal").fill("350000");
  await expect(page.getByLabel("Nominal")).toHaveValue("350.000");
  await page.getByRole("button", { name: "Simpan tagihan", exact: true }).click();
  const composerBill = page.locator(".biz-bill-row").filter({ hasText: "Pemasok Composer" });
  await composerBill.getByRole("button", { name: "Bayar" }).click();
  await expect(composerBill.getByText("Lunas")).toBeVisible();

  await page.goto(`${workspaceHref}/owner-flow`);
  await page.getByLabel("Akun Pribadi").click();
  await page.getByRole("option").first().click();
  await page.getByLabel("Nominal").fill("175000");
  await expect(page.getByLabel("Nominal")).toHaveValue("175.000");
  await page.getByRole("button", { name: "Catat arus pemilik" }).click();
  await expect(page.getByRole("status")).toHaveText("Arus pemilik tersimpan di kedua workspace.");
});

test("BIZ-2 reports lead with totals, cash flow, and relevant journal detail", async ({ page }) => {
  test.setTimeout(90_000);
  const reportEvidence = resolve("docs/design/biz2/after/step6");
  await mkdir(reportEvidence, { recursive: true });
  await page.clock.install({ time: new Date("2026-12-14T04:00:00.000Z") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Kedai Laporan");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("2.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  const workspaceHref = await page.getByRole("navigation", { name: /Navigasi utama bisnis|Business main navigation/ }).locator("a").first().getAttribute("href");
  if (!workspaceHref) throw new Error("Business overview link is missing.");
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("button", { name: "Muat data contoh" }).click();
  await expect(page.getByRole("status")).toHaveText("Data contoh dimuat.");
  await page.goto(`${workspaceHref}/sales/quick`);
  await page.getByLabel("Nominal").fill("125000");
  await page.getByRole("button", { name: "Simpan penjualan", exact: true }).click();
  await page.goto(`${workspaceHref}/expenses/new`);
  await page.getByLabel("Nominal").fill("35000");
  await page.getByRole("button", { name: "Simpan biaya", exact: true }).click();
  await page.goto(`${workspaceHref}/reports`);
  await expect(page.getByText("Laba bersih periode ini")).toBeVisible();
  await expect(page.locator(".biz-chart")).toBeVisible();
  await expect(page.locator(".biz-report-card")).toHaveCount(5);
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.screenshot({ path: resolve(reportEvidence, `index-id-${viewport.width}.png`), animations: "disabled" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: /Laba rugi/ }).click();
  await expect(page.getByText("Laba bersih · seluruh periode")).toBeVisible();
  await expect(page.getByText("Rincian terposting")).toBeVisible();
  await page.screenshot({ path: resolve(reportEvidence, "profit-loss-id-390.png"), animations: "disabled" });
  await page.goto(`${workspaceHref}/reports/cash-flow`);
  await expect(page.getByText("Arus kas bersih · seluruh periode")).toBeVisible();
  await expect(page.locator(".biz-chart")).toBeVisible();
  await expect(page.getByRole("region", { name: "Tabel Arus kas" })).toBeVisible();
  const detailAudit = await new AxeBuilder({ page }).analyze();
  expect(detailAudit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.screenshot({ path: resolve(reportEvidence, `cash-flow-id-${viewport.width}.png`), animations: "disabled" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.cookie = "flowt-locale=en; path=/"; });
  await page.goto(`${workspaceHref}/reports`);
  await expect(page.getByText("Net profit this period")).toBeVisible();
  await page.screenshot({ path: resolve(reportEvidence, "index-en-390.png"), animations: "disabled" });
  for (const report of ["position", "receivable-aging", "expenses"]) {
    await page.goto(`${workspaceHref}/reports/${report}`);
    await expect(page.getByText("Method: accrual · IDR")).toBeVisible();
    if (report === "position" || report === "expenses") await expect(page.locator(".biz-report-bars")).toBeVisible();
    else await expect(page.locator(".biz-report-aging")).toBeVisible();
    await page.screenshot({ path: resolve(reportEvidence, `${report}-en-390.png`), animations: "disabled" });
  }
});

test("BIZ-2 business supporting screens use consistent responsive layouts in id and en", async ({ page }) => {
  test.setTimeout(120_000);
  const screenEvidence = resolve("docs/design/biz2/after/step7");
  await mkdir(screenEvidence, { recursive: true });
  await page.clock.install({ time: new Date("2026-12-14T04:00:00.000Z") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Studio Penunjang");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("1.250.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  const workspaceHref = await page.getByRole("navigation", { name: /Navigasi utama bisnis|Business main navigation/ }).locator("a").first().getAttribute("href");
  if (!workspaceHref) throw new Error("Business overview link is missing.");
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi", exact: true }).click();
  await page.getByRole("button", { name: "Simpan mode" }).click();
  await page.getByRole("button", { name: "Muat data contoh" }).click();
  await expect(page.getByRole("status")).toHaveText("Data contoh dimuat.");
  const routes = ["cash", "accounting/coa", "accounting/journal", "accounting/periods", "contacts", "items", "tax", "ai", "more", "team", "settings"];
  for (const route of routes) {
    for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(viewport);
      await page.goto(`${workspaceHref}/${route}`);
      await expect(page.locator("h1")).toHaveCount(1);
      if (route === "ai" && viewport.width === 390) {
        await page.getByLabel("Tanyakan tentang catatan bisnis").fill("laba");
        await page.getByRole("button", { name: "Kirim", exact: true }).click();
        await expect(page.getByRole("log")).toContainText("laba bersih");
      }
      const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
      if (viewport.width === 390) {
        const audit = await new AxeBuilder({ page }).analyze();
        expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
      }
      await page.screenshot({ path: resolve(screenEvidence, `${route.replaceAll("/", "-")}-id-${viewport.width}.png`), animations: "disabled" });
    }
  }
  await page.evaluate(() => { document.cookie = "flowt-locale=en; path=/"; });
  for (const route of routes) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${workspaceHref}/${route}`);
    await expect(page.locator("h1")).toHaveCount(1);
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.screenshot({ path: resolve(screenEvidence, `${route.replaceAll("/", "-")}-en-390.png`), animations: "disabled" });
  }
});
