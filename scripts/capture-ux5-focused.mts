import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { createDemoBusinessData } from "../src/data/seed/business/demo";

const baseURL = process.env.FLOWT_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const page = await context.newPage();
await page.goto(baseURL);
await page.getByRole("button", { name: "Lewati" }).click();

for (const locale of ["id", "en"] as const) {
  await context.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
  for (const width of [390, 768, 1280] as const) {
    const height = width === 768 ? 1024 : width === 1280 ? 800 : 844;
    await page.setViewportSize({ width, height });
    for (const route of ["/masuk", "/daftar", "/lupa-password"]) {
      await page.goto(`${baseURL}${route}`);
      await page.locator("main").first().waitFor({ state: "visible" });
      const dir = resolve("docs/design/l2/after/matrix", String(width), locale);
      await mkdir(dir, { recursive: true });
      const slug = route.slice(1).replaceAll("/", "__");
      await page.screenshot({ path: resolve(dir, `${slug}.png`), fullPage: true, animations: "disabled" });
    }

    const onboardingContext = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    await onboardingContext.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
    const onboarding = await onboardingContext.newPage();
    await onboarding.goto(`${baseURL}/onboarding`);
    for (let step = 0; step < 3; step += 1) await onboarding.getByRole("button", { name: locale === "id" ? "Lanjut" : "Continue" }).click();
    const onboardingDir = resolve("docs/design/l2/after/matrix", String(width), locale);
    await mkdir(onboardingDir, { recursive: true });
    await onboarding.screenshot({ path: resolve(onboardingDir, "onboarding.png"), fullPage: true, animations: "disabled" });
    if (width === 390) await onboarding.screenshot({ path: resolve("docs/design/l2/after/390", locale, "onboarding-slide-4.png"), fullPage: true, animations: "disabled" });
    await onboardingContext.close();
  }
}

await page.goto(baseURL);
if (page.url().includes("onboarding")) await page.getByRole("button", { name: "Lewati" }).click();
await page.getByRole("button", { name: /Coba akun demo|Try demo account/ }).click();
await page.waitForURL(/\/home$/);
const business = createDemoBusinessData("2026-12-11");
await page.evaluate((seed) => localStorage.setItem("flowt:biz:v1", JSON.stringify(seed)), business);
const businessId = business.workspaces[0]?.id;
if (!businessId) throw new Error("Demo workspace missing.");
for (const locale of ["id", "en"] as const) {
  await context.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
  for (const width of [390, 768, 1280] as const) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 1280 ? 800 : 844 });
    await page.goto(`${baseURL}/biz/${businessId}/ai`);
    await page.locator("main").first().waitFor({ state: "visible" });
    const dir = resolve("docs/design/l2/after/matrix", String(width), locale);
    await mkdir(dir, { recursive: true });
    await page.screenshot({ path: resolve(dir, `biz__${businessId}__ai.png`), fullPage: true, animations: "disabled" });
    if (width === 390) {
      const primaryDir = resolve("docs/design/l2/after/390", locale);
      await mkdir(primaryDir, { recursive: true });
      await page.screenshot({ path: resolve(primaryDir, "business-assistant.png"), fullPage: true, animations: "disabled" });
    }
    await page.goto(`${baseURL}/ux5-route-not-found`);
    await page.locator("main").first().waitFor({ state: "visible" });
    const notFoundDir = resolve("docs/design/l2/after/matrix", String(width), locale);
    await mkdir(notFoundDir, { recursive: true });
    await page.screenshot({ path: resolve(notFoundDir, "not-found.png"), fullPage: true, animations: "disabled" });
  }
  for (const width of [390, 768, 1280] as const) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : width === 1280 ? 800 : 844 });
    const dir = resolve("docs/design/l2/after/matrix", String(width), locale);
    for (const report of ["profit-loss", "position", "cash-flow", "receivable-aging", "payable-aging", "expenses"] as const) {
      await page.goto(`${baseURL}/biz/${businessId}/reports/${report}`);
      await page.locator("main").first().waitFor({ state: "visible" });
      await page.screenshot({ path: resolve(dir, `biz__${businessId}__reports__${report}.png`), fullPage: true, animations: "disabled" });
    }
  }
}
await browser.close();
console.log("Focused UX-5 auth, onboarding slide 4, Business AI, and report captures refreshed.");
