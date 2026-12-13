import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const routes = [
  ["onboarding", "/onboarding"], ["login", "/masuk"], ["register", "/daftar"], ["forgot-password", "/lupa-password"],
  ["home", "/home"], ["add-manual", "/add"], ["add-ai", "/add?tab=ai"], ["add-upload", "/add?tab=upload"], ["upload-review", "/add/review"],
  ["transactions", "/transactions"], ["transaction-detail", "/transactions/tx-2026-07-05-0"], ["accounts", "/accounts"], ["account-detail", "/accounts/acc-bca"], ["account-new", "/accounts/new"],
  ["expenses", "/expenses"], ["budget", "/budget"], ["budget-detail", "/budget/budget-2026-12-other-expense"], ["reports", "/reports"],
  ["bills", "/bills"], ["bill-detail", "/bills/bill-internet"], ["targets", "/targets"], ["assistant", "/assistant"],
  ["recap", "/recap"], ["premium", "/premium"], ["settings", "/settings"], ["help", "/help"],
];
const output = resolve("docs/design/current-mobile");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await page.goto("http://localhost:3000");
await page.getByRole("button", { name: "Lewati" }).click();
await page.getByRole("button", { name: "Coba akun demo" }).click();
await page.waitForURL(/\/home$/);
for (const [name, route] of routes) {
  await page.goto(`http://localhost:3000${route}`);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(output, `${name}.png`), fullPage: true, animations: "disabled" });
  console.log(`${name}: ${route}`);
}
await browser.close();
