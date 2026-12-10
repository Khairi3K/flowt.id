import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const publicRoutes = [
  ["onboarding", "/onboarding"], ["login", "/masuk"], ["register", "/daftar"], ["forgot-password", "/lupa-password"],
];
const routes = [
  ["home", "/home"], ["add-manual", "/add"], ["add-ai", "/add?tab=ai"], ["add-upload", "/add?tab=upload"], ["upload-review", "/add/review"],
  ["transactions", "/transactions"], ["transaction-detail", "/transactions/tx-2026-07-05-0"], ["accounts", "/accounts"], ["account-detail", "/accounts/acc-bca"], ["account-new", "/accounts/new"],
  ["expenses", "/expenses"], ["budget", "/budget"], ["budget-detail", "/budget/budget-2026-12-other-expense"], ["reports", "/reports"], ["bills", "/bills"], ["bill-detail", "/bills/bill-internet"], ["targets", "/targets"], ["assistant", "/assistant"],
  ["recap", "/recap"], ["shared", "/shared"], ["premium", "/premium"], ["settings", "/settings"], ["help", "/help"],
];
const sizes = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [844, 390]];
const output = resolve(process.env.FLOWT_PHASE13_SCREEN_DIR ?? "docs/design/screens/phase-13/baseline");
const baseURL = process.env.FLOWT_PHASE13_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ headless: true });

for (const [width, height] of sizes) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(baseURL);
  const dir = resolve(output, `${width}x${height}`);
  await mkdir(dir, { recursive: true });
  await page.getByRole("heading", { name: "Catat, tanpa ribet." }).waitFor();
  await page.screenshot({ path: resolve(dir, "onboarding.png"), fullPage: true, animations: "disabled" });
  await page.getByRole("button", { name: "Lewati" }).click();
  for (const [name, route] of publicRoutes.slice(1)) {
    await page.goto(`${baseURL}${route}`);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("flowt:onboarding:v1", "true");
    });
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: "disabled" });
  }
  await page.goto(`${baseURL}/masuk`);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.waitForURL(/\/home$/);
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return data.transactions?.length > 0 && data.bills?.length > 0 && data.budgets?.length > 0 && data.accounts?.length > 0;
  });
  const ids = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return {
      transaction: data.transactions?.[0]?.id,
      bill: data.bills?.[0]?.id,
      budget: data.budgets?.[0]?.id,
      account: data.accounts?.[0]?.id,
    };
  });
  const liveRoutes = routes.map(([name, route]) => [name, route
    .replace("/transactions/tx-2026-07-05-0", `/transactions/${ids.transaction}`)
    .replace("/accounts/acc-bca", `/accounts/${ids.account}`)
    .replace("/budget/budget-2026-12-other-expense", `/budget/${ids.budget}`)
    .replace("/bills/bill-internet", `/bills/${ids.bill}`)]);
  for (const [name, route] of liveRoutes) {
    if (name === "shared") continue;
    await page.goto(`${baseURL}${route}`);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: "disabled" });
  }
  await page.goto(`${baseURL}/shared`);
  await page.getByRole("heading", { name: "Pilih yang dibagikan" }).waitFor();
  const firstName = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}").accounts?.[0]?.name);
  await page.getByLabel(firstName).check();
  await page.getByRole("button", { name: "Buat tautan" }).click();
  await page.screenshot({ path: resolve(dir, "shared.png"), fullPage: true, animations: "disabled" });
  await page.getByRole("link", { name: "Pratinjau penerima" }).click();
  await page.screenshot({ path: resolve(dir, "shared-receiver.png"), fullPage: true, animations: "disabled" });
  await context.close();
  console.log(`${width}x${height}: ${routes.length} layar`);
}
await browser.close();
