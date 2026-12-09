import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const output = process.env.FLOWT_CAPTURE_DIR ?? "docs/design/audit/before";
const mainRoutes = [
  "/home", "/expenses", "/budget", "/transactions", "/accounts",
  "/reports", "/bills", "/targets", "/assistant", "/settings", "/help",
  "/premium", "/recap", "/add", "/add?tab=ai", "/add?tab=upload",
  "/add/review", "/accounts/new", "/accounts/", "/transactions/", "/budget/", "/bills/",
  "/dev/components", "/dev/home-preview", "/dev/expenses-preview",
  "/dev/transactions-preview", "/ux-audit-not-found",
];
const viewports = [
  { name: "360x740", width: 360, height: 740 },
  { name: "390x844", width: 390, height: 844 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1280x800", width: 1280, height: 800 },
];
const keyViewports = [
  { name: "320x568", width: 320, height: 568 },
  { name: "430x932", width: 430, height: 932 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];
const keyRoutes = new Set([
  "/home", "/add", "/transactions", "/expenses", "/budget", "/assistant",
  "/accounts", "/reports", "/bills", "/targets",
]);

async function screenshot(page: Page, route: string, viewport: string, state = "demo") {
  const slug = route.replaceAll("/", "_").replaceAll("?", "_") || "root";
  const folder = resolve(output, slug);
  await page.evaluate(() => document.fonts.ready);
  if (route === "/reports" || route === "/expenses") {
    await page.locator(".recharts-surface").waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
  }
  await mkdir(folder, { recursive: true });
  await page.screenshot({
    path: resolve(folder, `${viewport}-${state}.png`),
    fullPage: true,
    animations: "disabled",
  });
}

async function loginDemo(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

test("capture seluruh route dan variasi viewport untuk audit UX-1", async ({ browser }) => {
  test.setTimeout(12 * 60_000);
  const context = await browser.newContext({ viewport: viewports[1] });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  await loginDemo(page);

  const ids = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return {
      account: data.accounts?.[0]?.id ?? "acc-bca",
      transaction: data.transactions?.[0]?.id ?? "missing-transaction",
      bill: data.bills?.[0]?.id ?? "missing-bill",
      budget: data.budgets?.toSorted((a: { month: string }, b: { month: string }) => b.month.localeCompare(a.month)).find((item: { categoryId: string | null }) => item.categoryId)?.id ?? "missing-budget",
    };
  });

  const routes = mainRoutes.map((route) => {
    if (route === "/accounts/new") return route;
    if (route === "/accounts/") return `/accounts/${ids.account}`;
    if (route === "/transactions/") return `/transactions/${ids.transaction}`;
    if (route === "/budget/") return `/budget/${ids.budget}`;
    if (route === "/bills/") return `/bills/${ids.bill}`;
    return route;
  });

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await page.locator("body").waitFor({ state: "visible" });
    await screenshot(page, route, viewport.name);
    }
  }

  for (const viewport of keyViewports) {
    await page.setViewportSize(viewport);
    for (const route of keyRoutes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await screenshot(page, route, viewport.name);
    }
  }

  for (const route of ["/", "/welcome", "/onboarding", "/login", "/masuk", "/daftar", "/lupa-password"]) {
    const publicContext = await browser.newContext({ viewport: viewports[1] });
    const publicPage = await publicContext.newPage();
    await publicPage.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
    await publicPage.goto(route);
    await publicPage.waitForLoadState("networkidle");
    await screenshot(publicPage, route, "390x844");
    await publicContext.close();
  }

  await context.close();
});

test("capture state kosong, angka ekstrem, saldo tersembunyi, loading, dialog, dan reduced motion", async ({ browser }) => {
  const context = await browser.newContext({ viewport: viewports[1] });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  await loginDemo(page);

  await page.goto("/settings");
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  await screenshot(page, "/settings", "390x844", "dialog-clear");
  await page.getByRole("alertdialog").getByRole("button", { name: "Batal" }).click();
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Kosongkan data" }).click();
  await page.goto("/home");
  await screenshot(page, "/home", "390x844", "empty");
  await page.goto("/settings");
  await page.getByRole("button", { name: "Muat data demo" }).click();
  await page.goto("/dev/home-preview?state=loading");
  await screenshot(page, "/dev/home-preview", "390x844", "loading");
  await expect.poll(() => page.locator(".flowt-skeleton").first().evaluate((node) => getComputedStyle(node, "::after").animationName)).toBe("flowt-skeleton-sheen");
  await page.goto("/home");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await screenshot(page, "/home", "390x844", "html-lang-en");
  await page.evaluate(() => { document.documentElement.lang = "id"; });
  await page.getByRole("button", { name: "Sembunyikan saldo" }).click();
  await screenshot(page, "/home", "390x844", "balance-hidden");

  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    const longName = "Tabungan utama untuk kebutuhan rumah dan rencana jangka panjang keluarga";
    if (data.accounts?.[0]) data.accounts[0].name = longName;
    const latest = data.transactions?.toSorted((a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date))[0];
    if (latest) {
      latest.amountMinor = 9_999_999_999;
      latest.merchant = "Merchant contoh dengan nama yang sangat panjang untuk menguji pemotongan teks";
    }
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
  });
  await page.reload();
  await page.getByRole("heading", { name: "Transaksi terbaru" }).waitFor();
  await page.getByRole("button", { name: "Tampilkan akun" }).click();
  await screenshot(page, "/home", "390x844", "extreme-amount-names");
  await page.getByRole("button", { name: "Ringkasan" }).click().catch(() => undefined);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await screenshot(page, "/home", "390x844", "font-200");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/dev/home-preview?state=loading");
  await expect.poll(() => page.locator(".flowt-skeleton").first().evaluate((node) => getComputedStyle(node, "::after").display)).toBe("none");
  await screenshot(page, "/dev/home-preview", "390x844", "reduced-motion");
  await page.goto("/dev/components");
  await page.getByRole("button", { name: "Buka dialog" }).click();
  await expect(page.getByRole("dialog", { name: "Pilih kategori" })).toBeVisible();
  await screenshot(page, "/dev/components", "390x844", "category-sheet");
  await context.close();
});

test("capture cepat Home, Akun, dan Laporan untuk review visual", async ({ browser }) => {
  const small = viewports[0]!;
  const phone = viewports[1]!;
  const context = await browser.newContext({ viewport: phone });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  await loginDemo(page);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto("/home");
    await screenshot(page, "/home", viewport.name);
  }
  await page.setViewportSize(small);
  await page.goto("/accounts");
  await screenshot(page, "/accounts", small.name);
  await page.setViewportSize(phone);
  await page.goto("/reports");
  await screenshot(page, "/reports", phone.name);
  await context.close();
});

test("capture not-found versi akhir pada viewport utama", async ({ browser }) => {
  const context = await browser.newContext({ viewport: viewports[1] });
  const page = await context.newPage();
  await loginDemo(page);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto("/ux-audit-not-found");
    await screenshot(page, "/ux-audit-not-found", viewport.name);
  }
  await context.close();
});
