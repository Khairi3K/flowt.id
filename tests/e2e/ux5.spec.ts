import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { createDemoBusinessData } from "@/data/seed/business/demo";

const root = resolve("docs/design/ux5/after");
const sizes = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];
const followupSizes = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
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

async function expectPatternFits(page: import("@playwright/test").Page, hostSelector: string, patternSelector: string) {
  const host = await page.locator(hostSelector).boundingBox();
  const pattern = await page.locator(patternSelector).boundingBox();
  expect(host, `${hostSelector} visible`).not.toBeNull();
  expect(pattern, `${patternSelector} visible`).not.toBeNull();
  if (!host || !pattern) return;
  expect(Math.abs(pattern.x - host.x)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(pattern.y - host.y)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(pattern.width - host.width)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(pattern.height - host.height)).toBeLessThanOrEqual(0.5);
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

test("UX-5 route templates and robot placement cover Personal and Business surfaces", async ({ page }) => {
  await loginDemo(page);
  await page.evaluate((seed) => localStorage.setItem("flowt:biz:v1", JSON.stringify(seed)), createDemoBusinessData("2026-12-11"));
  await page.setViewportSize({ width: 390, height: 844 });
  const routes = [
    ["/home", "T1"], ["/transactions", "T2"], ["/budget", "T3"],
    ["/add", "T4"], ["/assistant", "T5"], ["/settings", "T6"],
    ["/biz/biz-kopi-senja", "T1"], ["/biz/biz-kopi-senja/sales", "T2"],
    ["/biz/biz-kopi-senja/reports/profit-loss", "T3"], ["/biz/biz-kopi-senja/sales/new", "T4"],
    ["/biz/biz-kopi-senja/ai", "T5"], ["/biz/biz-kopi-senja/settings", "T6"],
    ["/biz/biz-kopi-senja/expenses/new", "T4"], ["/biz/biz-kopi-senja/reports", "T3"],
    ["/dev/home-preview", "T1"], ["/dev/transactions-preview", "T2"], ["/dev/expenses-preview", "T3"],
    ["/biz/new", "T7"],
  ] as const;
  for (const [route, template] of routes) {
    await page.goto(route);
    const templateTarget = route.startsWith("/biz/") && route !== "/biz/new" ? page.locator("#biz-main") : page.locator("main").first();
    await expect(templateTarget).toHaveAttribute("data-template", template);
    const audit = await page.evaluate(() => ({
      busts: document.querySelectorAll('[data-robot^="bust"]').length,
      robotOutsideAsset: [...document.querySelectorAll("[data-robot]")].some((element) => !(element instanceof HTMLImageElement) || !element.src.includes("/brand/robot/")),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    expect(audit.busts, `${route} has at most one bust robot`).toBeLessThanOrEqual(1);
    expect(audit.robotOutsideAsset, `${route} uses only the supplied robot assets`).toBe(false);
    expect(audit.overflow, `${route} has no horizontal page overflow`).toBe(false);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === "critical" || impact === "serious"), `${route} axe critical/serious violations`).toEqual([]);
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
    await dprPage.goto(new URL("/", page.url()).href);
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
    const pressed = await add.locator(".bottom-nav__add-glyph").evaluate((element) => getComputedStyle(element).transform);
    expect(pressed).not.toBe("none");
    await page.mouse.up();
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedDuration = await add.evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration));
  expect(reducedDuration).toBeLessThanOrEqual(0.00001);
});

test("UX-5 continuation keeps shared flow lines edge-to-edge and the balance strip readable", async ({ page }) => {
  test.setTimeout(180_000);
  await loginDemo(page);
  for (const size of followupSizes) {
    await page.setViewportSize(size);
    await page.goto("/home");
    await expectPatternFits(page, ".home-brand-hero", ".home-brand-hero__pattern");
    await expect(page.locator('.home-account-summary__band svg[viewBox="0 0 720 220"]')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `Home overflow di ${size.width}px`).toBeLessThanOrEqual(0);
    const directory = resolve("docs/design/ux5/after-b", String(size.width));
    await mkdir(directory, { recursive: true });
    await page.screenshot({ path: resolve(directory, "home.png"), animations: "disabled" });

    if (size.width === 390) {
      const contrast = await page.locator(".home-account-summary__band").evaluate((band) => {
        const root = getComputedStyle(document.documentElement);
        const start = root.getPropertyValue("--color-home-balance-start").trim();
        const end = root.getPropertyValue("--color-home-balance-end").trim();
        const colorPixel = (color: string) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas 2D tidak tersedia untuk ukur kontras.");
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3) as [number, number, number];
        };
        const startRgb = colorPixel(start);
        const heroRgb = colorPixel(root.getPropertyValue("--color-brand-deep").trim());
        const [red = 0, green = 0, blue = 0] = colorPixel(end);
        const hue = ([r, g, b]: [number, number, number]) => {
          const [max, min] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255];
          const delta = max - min;
          if (!delta) return 0;
          const channels = [r, g, b].map((value) => value / 255);
          const [redChannel = 0, greenChannel = 0, blueChannel = 0] = channels;
          const angle = max === redChannel ? ((greenChannel - blueChannel) / delta) % 6 : max === greenChannel ? (blueChannel - redChannel) / delta + 2 : (redChannel - greenChannel) / delta + 4;
          return (angle * 60 + 360) % 360;
        };
        const hueDelta = Math.min(Math.abs(hue(startRgb) - hue([red, green, blue])), 360 - Math.abs(hue(startRgb) - hue([red, green, blue])));
        const linear = (value: number) => {
          const srgb = value / 255;
          return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
        };
        const rgbLuminance = ([r, g, b]: [number, number, number]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
        const luminance = rgbLuminance([red, green, blue]);
        const heroCanvas = document.createElement("canvas");
        heroCanvas.width = heroCanvas.height = 1;
        const heroContext = heroCanvas.getContext("2d");
        if (!heroContext) throw new Error("Canvas 2D tidak tersedia untuk ukur pola header.");
        heroContext.fillStyle = root.getPropertyValue("--color-brand-deep").trim();
        heroContext.fillRect(0, 0, 1, 1);
        heroContext.fillStyle = root.getPropertyValue("--color-brand-mint").trim();
        for (const opacity of [0.075, 0.1, 0.18]) {
          heroContext.globalAlpha = opacity;
          heroContext.fillRect(0, 0, 1, 1);
        }
        heroContext.globalAlpha = 1;
        const heroPatternRgb = Array.from(heroContext.getImageData(0, 0, 1, 1).data).slice(0, 3) as [number, number, number];
        const heroPatternContrast = 1.05 / (rgbLuminance(heroPatternRgb) + 0.05);
        const background = getComputedStyle(band).backgroundImage;
        return { contrast: 1.05 / (luminance + 0.05), hueDelta, brighterThanHero: rgbLuminance(startRgb) > rgbLuminance(heroRgb), heroPatternContrast, heroPatternRgb, stopCount: (background.match(/\b\d+(?:\.\d+)?%(?=\s*(?:,|\)))/g) ?? []).length, background, patternCount: band.querySelectorAll('svg[viewBox="0 0 720 220"]').length, endRgb: [red, green, blue] };
      });
      expect(contrast.contrast).toBeGreaterThanOrEqual(4.5);
      expect(contrast.heroPatternContrast).toBeGreaterThanOrEqual(4.5);
      expect(contrast.hueDelta).toBeLessThanOrEqual(30);
      expect(contrast.brighterThanHero).toBe(true);
      expect(contrast.stopCount).toBe(2);
      expect(contrast.patternCount).toBe(0);
      await page.locator(".home-brand-hero").screenshot({ path: resolve("docs/design/ux5/after-b/home-hero-390.png") });
      await page.locator(".home-account-summary__band").screenshot({ path: resolve("docs/design/ux5/after-b/home-strip-390.png") });

      const browser = page.context().browser();
      if (!browser) throw new Error("Playwright browser tidak tersedia untuk capture DPR 3.");
      const context = await browser.newContext({ viewport: size, deviceScaleFactor: 3 });
      const dprPage = await context.newPage();
      await dprPage.goto(new URL("/", page.url()).href);
      await dprPage.getByRole("button", { name: "Lewati" }).click();
      await dprPage.getByRole("button", { name: "Coba akun demo" }).click();
      await dprPage.waitForURL(/\/home$/);
      await dprPage.locator(".home-brand-hero").screenshot({ path: resolve("docs/design/ux5/after-b/home-hero-390-dpr3.png") });
      await dprPage.goto(new URL("/assistant", dprPage.url()).href);
      await dprPage.locator(".assistant-header").screenshot({ path: resolve("docs/design/ux5/after-b/assistant-header-390-dpr3.png") });
      await context.close();
    }

    await page.goto("/assistant");
    await expect(page.locator(".assistant-header")).toBeVisible();
    const headerOverflow = await page.locator(".assistant-header").evaluate((header) => header.scrollWidth - header.clientWidth);
    expect(headerOverflow, `Assistant header overflow di ${size.width}px`).toBeLessThanOrEqual(0);
    await page.screenshot({ path: resolve(directory, "assistant.png"), animations: "disabled" });
    if ([390, 1280].includes(size.width)) {
      await page.goto("/home");
      await expect(page.locator(".ask-flowt-card")).toBeVisible();
      await page.locator(".ask-flowt-card").screenshot({ path: resolve("docs/design/ux5/after-b", `home-flowt-ai-${size.width}.png`) });
      await page.goto("/premium");
      await expectPatternFits(page, ".premium-hero", '.premium-hero > svg[viewBox="0 0 720 360"]');
      await page.locator(".premium-hero").screenshot({ path: resolve("docs/design/ux5/after-b", `premium-hero-${size.width}.png`) });
    }
  }
});

test("batch 5 center add action opens the manual form at mobile and tablet widths", async ({ page }) => {
  const evidence = resolve("docs/design/screens/batch-5/add-button");
  await mkdir(evidence, { recursive: true });
  await loginDemo(page);

  for (const { width, height } of [
    { width: 390, height: 844 },
    { width: 360, height: 740 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/home");
    const add = page.locator(".bottom-nav__add");
    await expect(add).toHaveAttribute("href", "/add");
    await expect(add).toHaveAccessibleName("Tambah transaksi");
    const box = await add.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: resolve(evidence, `before-${width}.png`), animations: "disabled" });

    await add.click();
    await expect(page).toHaveURL(/\/add$/);
    await expect(page.getByRole("tab", { name: "Manual" })).toHaveAttribute("aria-selected", "true");
    await page.screenshot({ path: resolve(evidence, `after-${width}.png`), animations: "disabled" });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  }
});
