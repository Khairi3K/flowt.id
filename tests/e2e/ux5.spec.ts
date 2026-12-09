import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const root = resolve("docs/design/ux5/after");
const sizes = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function expectOverlayBounds(page: import("@playwright/test").Page, selector: string, width: number) {
  const box = await page.locator(selector).boundingBox();
  expect(box, `${selector} visible at ${width}px`).not.toBeNull();
  if (!box) return;
  if (width < 640) {
    expect(Math.abs(box.x), `${selector} left edge at ${width}px`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(box.x + box.width - width), `${selector} right edge at ${width}px`).toBeLessThanOrEqual(0.5);
  } else {
    expect(box.x).toBeGreaterThanOrEqual(-0.5);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5);
  }
}

test("UX-5 sheets reach both mobile edges and model picker remains in desktop viewport", async ({ page }) => {
  test.setTimeout(120_000);
  await loginDemo(page);
  for (const { width, height } of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto("/home");
    await mkdir(resolve(root, "390"), { recursive: true });
    await page.getByRole("button", { name: "Tampilkan akun" }).click();
    await expectOverlayBounds(page, ".flowt-dialog", width);
    if (width === 390) await page.screenshot({ path: resolve(root, "390/account-sheet.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Keluar dari akun" }).click();
    await expectOverlayBounds(page, ".flowt-dialog", width);
    if (width === 390) await page.screenshot({ path: resolve(root, "390/logout-sheet.png") });
    await page.keyboard.press("Escape");

    await page.goto("/assistant");
    await page.locator(".assistant-model-trigger").click();
    await expectOverlayBounds(page, ".model-picker-dialog", width);
    if (width === 390) await page.screenshot({ path: resolve(root, "390/model-picker.png") });
  }
});

test("UX-5 alert confirmation uses a full-width mobile sheet and centered desktop dialog", async ({ page }) => {
  await loginDemo(page);
  for (const { width, height } of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto("/transactions");
    await page.locator('a[href^="/transactions/"]').first().click();
    await page.getByRole("button", { name: "Hapus transaksi" }).click();
    await expectOverlayBounds(page, ".flowt-alert-dialog", width);
    if (width === 390) await page.screenshot({ path: resolve(root, "390/delete-confirm.png") });
    await page.keyboard.press("Escape");
  }
});

test("UX-5 captures Home and assistant across target viewport sizes", async ({ page }) => {
  test.setTimeout(180_000);
  await loginDemo(page);
  for (const size of sizes) {
    await page.setViewportSize(size);
    const directory = resolve(root, String(size.width));
    await mkdir(directory, { recursive: true });
    await page.goto("/home");
    await page.screenshot({ path: resolve(directory, "home.png"), animations: "disabled" });
    await page.goto("/assistant");
    await page.screenshot({ path: resolve(directory, "assistant.png"), animations: "disabled" });
  }
  for (const deviceScaleFactor of [1, 2, 3]) {
    const context = await page.context().browser()!.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor });
    const dprPage = await context.newPage();
    await dprPage.goto("http://localhost:3000");
    await dprPage.getByRole("button", { name: "Lewati" }).click();
    await dprPage.getByRole("button", { name: "Coba akun demo" }).click();
    await dprPage.waitForURL(/\/home$/);
    const add = dprPage.locator(".bottom-nav__add");
    await add.screenshot({ path: resolve(root, `add-dpr-${deviceScaleFactor}.png`), animations: "disabled" });
    const box = await add.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await context.close();
  }
});

test("UX-5 add navigation keeps keyboard focus, press feedback, and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  const add = page.locator(".bottom-nav__add");
  await page.locator('.bottom-nav a[href="/expenses"]').focus();
  await page.keyboard.press("Tab");
  await expect(add).toBeFocused();
  const focus = await add.evaluate((element) => {
    const style = getComputedStyle(element);
    return { visible: element.matches(":focus-visible"), outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focus).toEqual({ visible: true, outlineStyle: "solid", outlineWidth: "2px" });

  const box = await add.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const pressed = await add.evaluate((element) => getComputedStyle(element).transform);
    expect(pressed).not.toBe("none");
    await page.mouse.up();
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedDuration = await add.evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration));
  expect(reducedDuration).toBeLessThanOrEqual(0.00001);
});
