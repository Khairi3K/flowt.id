import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const beforeRoot = resolve("docs/design/ux4/before");
const routes = [
  "/home", "/add", "/add?tab=ai", "/add?tab=upload", "/transactions",
  "/accounts", "/budget", "/expenses", "/reports", "/bills", "/targets",
  "/settings", "/premium", "/recap", "/help", "/assistant",
];
const afterRoot = resolve("docs/design/ux4/after");

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

test("UX-4 baseline: capture main routes at 390 and 430px", async ({ page }) => {
  test.skip(!process.env.FLOWT_UX4_CAPTURE_BEFORE, "Baseline sudah tersimpan; jalankan eksplisit untuk mengambil ulang.");
  test.setTimeout(180_000);
  await loginDemo(page);
  await page.clock.setFixedTime(new Date("2026-12-09T12:00:00+07:00"));
  for (const width of [390, 430]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 932 });
    for (const route of routes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => document.body.innerText.trim().length > 0);
      await page.waitForTimeout(500);
      const parsed = new URL(route, "http://localhost");
      const key = `${parsed.pathname.slice(1).replaceAll("/", "-")}${parsed.search ? `-${parsed.searchParams.get("tab")}` : ""}`;
      await mkdir(resolve(beforeRoot, String(width)), { recursive: true });
      await page.screenshot({ path: resolve(beforeRoot, String(width), `${key}.png`), animations: "disabled" });
    }
  }
});

test("UX-4 Home actions, logout persistence, chat viewport and picker sizes", async ({ page }) => {
  test.setTimeout(120_000);
  await loginDemo(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/home");
  await expect(page.getByRole("link", { name: "Pengeluaran" })).toContainText("Biaya");
  await page.setViewportSize({ width: 430, height: 932 });
  await expect(page.getByRole("link", { name: /Biaya/ })).toContainText("Biaya");
  await expect(page.getByRole("link", { name: "Hubungi bantuan" })).toHaveAttribute("href", "/help");
  await page.getByRole("link", { name: "Hubungi bantuan" }).click();
  await expect(page).toHaveURL(/\/help$/);
  await page.goto("/home");
  await page.getByRole("link", { name: "Pengaturan" }).last().click();
  await expect(page).toHaveURL(/\/settings$/);
  await page.goto("/home");
  const dataKey = "flowt:data:v2";
  const dataBefore = await page.evaluate((key) => localStorage.getItem(key), dataKey);
  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await expect(page.getByRole("heading", { name: "Keluar dari flowt?" })).toBeVisible();
  await page.getByRole("button", { name: "Keluar", exact: true }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await expect(page.getByText("Kamu sudah keluar.")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), dataKey)).toBe(dataBefore);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), dataKey)).toBe(dataBefore);

  await page.goto("/transactions");
  const allFilter = page.getByRole("button", { name: "Semua" });
  await expect(allFilter).toBeVisible();
  await expect(allFilter).toHaveAttribute("aria-pressed", "true");
  expect(await allFilter.evaluate((element) => getComputedStyle(element).color)).not.toBe(await allFilter.evaluate((element) => getComputedStyle(element).backgroundColor));

  for (const width of [320, 360, 390, 430, 768, 1280]) {
    const height = width === 320 ? 640 : width === 390 ? 420 : 844;
    await page.setViewportSize({ width, height });
    await page.goto("/assistant");
    await page.waitForLoadState("networkidle");
    if (width >= 768) {
      const conversation = page.getByRole("log", { name: "Percakapan dengan Flowt AI" });
      await conversation.focus();
      await expect(conversation).toBeFocused();
    }
    const composer = page.locator(".assistant-page--full form");
    const box = await composer.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeGreaterThanOrEqual(height - 80);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1);
    const trigger = page.locator(".assistant-model-trigger");
    await trigger.click();
    await expect(page.getByRole("option", { name: /Flowt 4\.5/ })).toBeVisible();
    await expect(page.getByRole("option", { name: /Flowt 4\.5/ })).toContainText("Gratis");
    expect(await page.locator(".model-picker-dialog").evaluate((dialog) => dialog.contains(document.activeElement))).toBe(true);
    if (width < 640) {
      const pickerBox = await page.locator(".model-picker-dialog").boundingBox();
      expect(pickerBox).not.toBeNull();
      expect(pickerBox!.height).toBeLessThanOrEqual(height * 0.85 + 1);
    }
    if (width >= 768) {
      const pickerBox = await page.locator(".model-picker-dialog").boundingBox();
      expect(pickerBox).not.toBeNull();
      expect(pickerBox!.x).toBeGreaterThanOrEqual(0);
      expect(pickerBox!.y).toBeGreaterThanOrEqual(0);
      expect(pickerBox!.x + pickerBox!.width).toBeLessThanOrEqual(width);
      expect(pickerBox!.y + pickerBox!.height).toBeLessThanOrEqual(height);
    }
    if (width === 390) {
      await page.getByRole("option", { name: /Flowt 5\.0/ }).click({ force: true });
      await expect(page.getByRole("link", { name: /Premium/ })).toBeVisible();
    } else if (width === 320) {
      await page.locator(".bg-scrim").click({ position: { x: 8, y: 8 } });
      await expect(page.getByRole("option")).toHaveCount(0);
      await expect(trigger).toBeFocused();
      continue;
    } else if (width === 360) {
      await page.getByRole("option", { name: /Flowt 4\.5/ }).click();
      await expect(page.getByRole("option")).toHaveCount(0);
      await expect(trigger).toBeFocused();
      continue;
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("option")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

test("UX-4 captures updated product routes at 390px", async ({ page }) => {
  test.setTimeout(120_000);
  await loginDemo(page);
  await page.clock.setFixedTime(new Date("2026-12-09T12:00:00+07:00"));
  for (const width of [390, 430]) {
    await mkdir(resolve(afterRoot, String(width)), { recursive: true });
    for (const route of routes) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 932 });
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => document.body.innerText.trim().length > 0);
      await page.waitForTimeout(500);
      const parsed = new URL(route, "http://localhost");
      const key = `${parsed.pathname.slice(1).replaceAll("/", "-")}${parsed.search ? `-${parsed.searchParams.get("tab")}` : ""}`;
      await page.screenshot({ path: resolve(afterRoot, String(width), `${key}.png`), animations: "disabled" });
    }
  }
  await mkdir(resolve(afterRoot, "chat"), { recursive: true });
  await page.setViewportSize({ width: 390, height: 420 });
  await page.goto("/assistant");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: resolve(afterRoot, "chat/390x420.png"), animations: "disabled" });
  await page.locator(".assistant-model-trigger").click();
  await page.screenshot({ path: resolve(afterRoot, "chat/model-picker-390.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/assistant");
  await page.locator(".assistant-model-trigger").click();
  await page.screenshot({ path: resolve(afterRoot, "chat/model-picker-1280.png"), animations: "disabled" });
});
