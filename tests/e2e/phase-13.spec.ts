import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function loginDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.waitForURL(/\/home$/);
}

test("Fase 13: navigasi utama punya tujuan yang sama di HP dan desktop", async ({ page }) => {
  await loginDemo(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await page.locator(".bottom-nav a").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).pathname));
  await expect(page.locator(".bottom-nav")).toBeVisible();
  await expect(page.locator("aside")).toBeHidden();

  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await page.locator('aside nav[aria-label="Navigasi utama"] a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).pathname));
  const addButton = await page.locator('aside > a[href="/add"]').count();
  await expect(page.locator(".bottom-nav")).toBeHidden();
  await expect(page.locator("aside")).toBeVisible();
  expect([...desktop, ...(addButton ? ["/add"] : [])].sort()).toEqual([...mobile].sort());
});

test("Fase 13: route utama dan Fase 12 bebas dari Axe serious/critical di HP dan desktop", async ({ page }) => {
  test.setTimeout(120_000);
  await loginDemo(page);
  const data = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return { transactionId: stored.transactions[0].id, accountId: stored.accounts[0].id, budgetId: stored.budgets[0].id, billId: stored.bills[0].id, accountName: stored.accounts[0].name };
  });
  const routes = [
    "/home", "/expenses", "/budget", `/budget/${data.budgetId}`, "/transactions", `/transactions/${data.transactionId}`, "/accounts", `/accounts/${data.accountId}`, "/accounts/new",
    "/reports", "/bills", `/bills/${data.billId}`, "/targets", "/add", "/add?tab=ai", "/add?tab=upload", "/add/review",
    "/recap", "/premium", "/settings", "/help",
  ];

  for (const viewport of [{ width: 360, height: 740 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const route of routes) {
      await page.goto(route);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations.filter((item) => item.impact === "serious" || item.impact === "critical"), `${route} at ${viewport.width}px`).toEqual([]);
    }
    await page.goto("/shared");
    await page.getByLabel(data.accountName).check();
    await page.getByRole("button", { name: "Buat tautan" }).click();
    const senderAudit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(senderAudit.violations.filter((item) => item.impact === "serious" || item.impact === "critical"), `shared sender at ${viewport.width}px`).toEqual([]);
    await page.getByRole("link", { name: "Pratinjau penerima" }).click();
    await expect(page).toHaveTitle("Tampilan bersama | Flowt");
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations.filter((item) => item.impact === "serious" || item.impact === "critical"), `shared receiver at ${viewport.width}px`).toEqual([]);
    await page.evaluate(() => localStorage.removeItem("flowt:shared-links:v1"));
  }
});

test("Fase 13: keyboard membuka dan menutup pemilih akun lalu memulihkan fokus", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/add");
  const account = page.getByRole("button", { name: /Akun/ }).first();
  for (let attempt = 0; attempt < 30; attempt += 1) {
    await page.keyboard.press("Tab");
    if (await account.evaluate((node) => node === document.activeElement)) break;
  }
  await expect(account).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox", { name: "Akun" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox", { name: "Akun" })).toBeHidden();
  await expect(account).toBeFocused();
});

test("Fase 13: reduced motion menonaktifkan animasi dan service worker tidak aktif di development", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await loginDemo(page);
  await page.goto("/reports");
  const animationName = await page.locator(".flowt-chart-enter").first().evaluate((node) => getComputedStyle(node).animationName);
  expect(animationName).toBe("none");
  await page.waitForTimeout(100);
  const registrations = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  expect(registrations).toBe(0);
});
