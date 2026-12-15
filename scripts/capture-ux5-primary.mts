import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { createDemoBusinessData } from "../src/data/seed/business/demo";

const baseUrl = process.env.FLOWT_URL ?? "http://localhost:3000";
const output = resolve("docs/design/l2/after");
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(baseUrl, { waitUntil: "networkidle" });
if (page.url().includes("onboarding")) {
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: /Coba akun demo|Try demo account/ }).click();
  await page.waitForURL(/\/home$/);
}
await page.evaluate((seed) => localStorage.setItem("flowt:biz:v1", JSON.stringify(seed)), createDemoBusinessData());

const captures = [
  { route: "/home", name: "home" },
  { route: "/assistant", name: "assistant" },
  { route: "/biz/biz-kopi-senja", name: "business-home" },
  { route: "/biz/biz-kopi-senja/ai", name: "business-assistant" },
  { route: "/dev/home-directions", name: "home-directions" },
];
const viewports = [
  { width: 390, height: 844, locales: ["id", "en"] },
  { width: 768, height: 1024, locales: ["id"] },
  { width: 1280, height: 800, locales: ["id"] },
];

for (const viewport of viewports) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  for (const locale of viewport.locales) {
    await context.addCookies([{ name: "flowt-locale", value: locale, url: baseUrl }]);
    for (const capture of captures) {
      const directory = resolve(output, String(viewport.width), locale);
      await mkdir(directory, { recursive: true });
      await page.goto(`${baseUrl}${capture.route}`, { waitUntil: "networkidle" });
      await page.locator("main").first().waitFor({ state: "visible" });
      await page.waitForTimeout(250);
      await page.screenshot({ path: resolve(directory, `${capture.name}.png`) });
    }
  }
}
await browser.close();
