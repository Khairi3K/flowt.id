import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { createDemoData } from "../src/data/seed/demo";

const baseURL = process.env.FLOWT_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto(baseURL);
await page.getByRole("button", { name: "Lewati" }).click();
await page.getByRole("button", { name: "Coba akun demo" }).click();
await page.waitForURL(/\/home$/);
const emptyData = createDemoData("2026-12-11");
emptyData.transactions = [];
emptyData.budgets = [];
await page.evaluate((data) => localStorage.setItem("flowt:data:v2", JSON.stringify(data)), emptyData);

for (const locale of ["id", "en"] as const) {
  await context.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
  for (const width of [390, 768, 1280] as const) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 1280 ? 800 : 844 });
    for (const route of ["budget", "transactions"]) {
      await page.goto(`${baseURL}/${route}`);
      await page.reload();
      await page.locator("main").first().waitFor({ state: "visible" });
      const dir = resolve("docs/design/l2/after/empty", String(width), locale);
      await mkdir(dir, { recursive: true });
      await page.screenshot({ path: resolve(dir, `${route}.png`), fullPage: true, animations: "disabled" });
      if (width === 390) {
        const primaryDir = resolve("docs/design/l2/after/390", locale);
        await mkdir(primaryDir, { recursive: true });
        await page.screenshot({ path: resolve(primaryDir, `${route}-empty.png`), fullPage: true, animations: "disabled" });
      }
    }
  }
}
await browser.close();
console.log("Empty budget and transaction states captured at three widths in both locales.");
