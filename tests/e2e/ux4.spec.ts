import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const beforeRoot = resolve("docs/design/ux4/before");
const routes = [
  "/home", "/add", "/add?tab=ai", "/add?tab=upload", "/transactions",
  "/accounts", "/budget", "/expenses", "/reports", "/bills", "/targets",
  "/settings", "/premium", "/recap", "/help", "/assistant",
];

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

test("UX-4 baseline: capture main routes at 390 and 430px", async ({ page }) => {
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
