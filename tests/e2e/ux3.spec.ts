import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const root = resolve("docs/design/ux3/after");

async function enterDemo(page: import("@playwright/test").Page) {
  await page.clock.install({ time: new Date("2026-12-08T12:00:00+07:00") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home/);
}

async function send(page: import("@playwright/test").Page, value: string) {
  const input = page.getByLabel("Pesan untuk Flowt AI");
  await input.fill(value);
  await input.press("Enter");
}

test("UX-3 captures product screens and guards rendered controls and labels", async ({ page }) => {
  test.setTimeout(90_000);
  await enterDemo(page);
  await mkdir(resolve(root, "screens/390"), { recursive: true });
  const routes = ["/home", "/add", "/add?tab=ai", "/transactions", "/accounts", "/accounts/acc-bca", "/budget", "/expenses", "/reports", "/bills", "/targets", "/settings", "/premium", "/recap", "/help"];
  for (const route of routes) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.ok(), `Rute ${route} merespons`).toBe(true);
    await page.waitForFunction(() => document.body.innerText.trim().length > 0);
    await page.waitForTimeout(180);
    const parsed = new URL(route, "http://localhost");
    const key = `${parsed.pathname.slice(1).replaceAll("/", "-")}${parsed.search ? `-${parsed.searchParams.get("tab")}` : ""}` || "home";
    await page.screenshot({ path: resolve(root, `screens/390/${key}.png`), animations: "disabled" });
    await expect(page.locator("select:visible, input[type=date]:visible, input[type=month]:visible")).toHaveCount(0);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/(?:Ã|Â|â€|â€¢|âˆ)/);
    expect(text).not.toMatch(/\b(?:acc|food|transport|shopping|salary|bills)-[a-z0-9-]+\b/i);
  }

  await page.goto("/assistant");
  await mkdir(resolve(root, "chat"), { recursive: true });
  const trigger = page.locator(".assistant-model-trigger");
  await trigger.click();
  await expect(page.getByRole("option", { name: /Flowt 5\.0/ })).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("option", { name: /Flowt 5\.1/ })).toHaveAttribute("aria-disabled", "true");
  await page.screenshot({ path: resolve(root, "chat/model-picker-locked-390.png"), animations: "disabled" });
  await page.getByRole("option", { name: /Flowt 5\.0/ }).click({ force: true });
  await expect(page.getByRole("link", { name: /Premium/ }).last()).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/model-upgrade-390.png"), animations: "disabled" });

  await page.evaluate(() => {
    const key = "flowt:data:v2";
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    data.profile = { ...data.profile, plan: "premium" };
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.goto("/assistant");
  await page.locator(".assistant-model-trigger").click();
  await expect(page.getByRole("option", { name: /Flowt 5\.1/ })).toHaveAttribute("aria-disabled", "false");
  await page.screenshot({ path: resolve(root, "chat/model-picker-premium-390.png"), animations: "disabled" });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/assistant");
  await page.locator(".assistant-model-trigger").click();
  await page.screenshot({ path: resolve(root, "chat/model-picker-premium-1280.png"), animations: "disabled" });
});

test("UX-3 icon assets render at 1x and 3x and fit narrow and tablet layouts", async ({ page, browser }) => {
  await enterDemo(page);
  await page.goto("/dev/components");
  const sheet = page.locator('[data-gallery-section="ux3-assets"]');
  await expect(sheet).toBeVisible();
  await mkdir(resolve(root, "assets/1x"), { recursive: true });
  await mkdir(resolve(root, "assets/3x"), { recursive: true });
  const context = await browser.newContext({ deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });
  const page3x = await context.newPage();
  await page3x.goto(new URL("/dev/components", page.url()).href);
  for (const item of await sheet.locator("[data-asset]").all()) {
    const name = await item.getAttribute("data-asset");
    const icon = item.locator("svg");
    await icon.screenshot({ path: resolve(root, `assets/1x/${name}.png`), scale: "css" });
    await page3x.locator(`[data-asset="${name}"] svg`).screenshot({ path: resolve(root, `assets/3x/${name}.png`), scale: "device" });
  }
  await context.close();
  await sheet.screenshot({ path: resolve(root, "assets-sheet.png"), animations: "disabled" });
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});

test("UX-3 captures chat empty, typing, streaming, offline, draft, saved, data, error, long, quota, keyboard, tablet and desktop states", async ({ page }) => {
  test.setTimeout(60_000);
  await enterDemo(page);
  await mkdir(resolve(root, "chat"), { recursive: true });
  await page.goto("/assistant");
  await expect(page.getByRole("heading", { name: "Halo, Dita" })).toBeVisible();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.screenshot({ path: resolve(root, "chat/empty-390.png"), animations: "disabled" });

  const input = page.getByLabel("Pesan untuk Flowt AI");
  await input.fill("Bantu saya merapikan pengeluaran minggu ini");
  await page.screenshot({ path: resolve(root, "chat/typing-390.png"), animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 420 });
  await page.screenshot({ path: resolve(root, "chat/keyboard-viewport-390x420.png"), animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await input.fill("");

  await send(page, "Halo Flowt");
  await expect(page.getByRole("button", { name: "Hentikan balasan" })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/streaming-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Hentikan balasan" }).click();

  await page.context().setOffline(true);
  await expect(page.getByRole("status").filter({ hasText: /offline|terputus|tidak ada koneksi/i })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/offline-390.png"), animations: "disabled" });
  await page.context().setOffline(false);
  await page.goto("/assistant?testNoDelay=1");

  await page.getByRole("button", { name: "Menu Flowt AI" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/menu-open-390.png"), animations: "disabled" });
  await page.getByRole("menuitem", { name: "Chat baru" }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await send(page, "beli kopi 25rb pakai gopay");
  await expect(page.getByRole("heading", { name: "Draf transaksi" })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/draft-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByRole("link", { name: "Lihat transaksi" })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/saved-390.png"), animations: "disabled" });

  await page.getByRole("button", { name: "Menu Flowt AI" }).click();
  await page.getByRole("menuitem", { name: "Chat baru" }).click();
  await send(page, "pengeluaran minggu ini");
  await expect(page.getByRole("heading", { name: "Ringkasan periode" })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/data-390.png"), animations: "disabled" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: resolve(root, "chat/data-1280.png"), animations: "disabled" });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.screenshot({ path: resolve(root, "chat/data-768.png"), animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });

  await page.getByRole("button", { name: "Menu Flowt AI" }).click();
  await page.getByRole("menuitem", { name: "Chat baru" }).click();
  await send(page, "__error__");
  await expect(page.getByRole("button", { name: "Coba lagi" })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/error-390.png"), animations: "disabled" });

  await page.getByRole("button", { name: "Menu Flowt AI" }).click();
  await page.getByRole("menuitem", { name: "Chat baru" }).click();
  const longMessage = "Tolong bantu saya memahami pengeluaran rumah tangga bulan ini dan beri ringkasan berdasarkan transaksi yang sudah saya catat dengan penjelasan yang mudah dibaca.";
  await send(page, longMessage);
  await expect(page.getByText(longMessage, { exact: true })).toBeVisible();
  await page.screenshot({ path: resolve(root, "chat/long-message-390.png"), animations: "disabled" });

  await page.evaluate(() => localStorage.setItem("flowt:assistant-quota:v1", JSON.stringify({ date: "2026-12-08", count: 10 })));
  await page.goto("/assistant?testNoDelay=1");
  await expect(page.getByLabel("Pesan untuk Flowt AI")).toBeDisabled();
  await page.screenshot({ path: resolve(root, "chat/quota-390.png"), animations: "disabled" });
});
