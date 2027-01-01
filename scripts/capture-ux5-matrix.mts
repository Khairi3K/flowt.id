import { chromium, type Page } from "@playwright/test";
import { mkdir, readdir } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { createDemoBusinessData } from "../src/data/seed/business/demo";

const appRoot = resolve("src/app");
const outputRoot = resolve(process.env.FLOWT_UX4_OUTPUT_ROOT ?? process.cwd());
const phase = process.env.UX4_CAPTURE_PHASE === "before" ? "before" : "after";
const baseURL = process.env.FLOWT_BASE_URL ?? "http://localhost:3000";
const widths = [390, 768, 1280];
const locales = ["id", "en"];
const captureLocales = locales;
const publicRoutes = new Set(["/", "/welcome", "/onboarding", "/login", "/masuk", "/daftar", "/lupa-password"]);
const routeFilter = process.env.FLOWT_UX4_ROUTE_FILTER;
const personalOnly = process.env.FLOWT_PERSONAL_ONLY === "1";
type RoutePage = { route: string; file: string };
type DemoRouteIds = { account: string; transaction: string; bill: string; budget: string; biz: string; invoice: string; businessBill: string; contact: string };

async function findPages(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? findPages(path) : entry.name === "page.tsx" ? [path] : [];
  }));
  return nested.flat();
}
function routeFor(file: string): string {
  return `/${relative(appRoot, dirname(file)).split(sep).filter((part) => !/^\([^/]+\)$/.test(part) && !part.startsWith("@")).map((part) => part.replace(/^\[\[\.\.\.(.+)\]\]$/, ":$1?").replace(/^\[\.\.\.(.+)\]$/, ":$1*").replace(/^\[(.+)\]$/, ":$1")).join("/")}`.replace(/\/$/, "") || "/";
}
function slug(route: string) { return route === "/" ? "root" : route.slice(1).replaceAll("/", "__").replaceAll(":", "").replaceAll("*", "all").replaceAll("?", "optional"); }
function expand(route: string, ids: DemoRouteIds): string {
  if (route === "/accounts/:id") return `/accounts/${ids.account}`;
  if (route === "/transactions/:id") return `/transactions/${ids.transaction}`;
  if (route.endsWith("/:slug*")) return route.replace(":bizId", ids.biz).replace("/:slug*", "/sales");
  const business = route.startsWith("/biz/");
  return route.replaceAll(":bizId", ids.biz)
    .replace(":invoiceId", ids.invoice)
    .replace(":contactId", ids.contact)
    .replace(":billId", business ? ids.businessBill : ids.bill)
    .replace(":budgetId", ids.budget)
    .replace(":token", "ux5-invalid-token");
}
function imagePath(route: string, width: number, locale: string) { return `docs/design/l2/${phase}/matrix/${width}/${locale}/${slug(route)}.png`; }

const routeFiles: RoutePage[] = (await findPages(appRoot)).map((file) => ({ route: routeFor(file), file: relative(process.cwd(), file).split(sep).join("/") })).sort((a, b) => a.route.localeCompare(b.route));
const captureRoutes = routeFilter ? routeFiles.filter(({ route }) => route === routeFilter) : routeFiles;
const runtimeErrors: string[] = [];
function watchPage(page: Page, label: string) {
  page.on("pageerror", (error) => runtimeErrors.push(`${label} pageerror: ${error.message}`));
  page.on("console", (message) => { if (message.type() === "error") runtimeErrors.push(`${label} console.error: ${message.text()}`); });
  page.on("requestfailed", (request) => runtimeErrors.push(`${label} request failed: ${request.url()} (${request.failure()?.errorText ?? "unknown"})`));
  page.on("response", (response) => {
    const expectedMissingShare = response.status() === 404 && response.url().includes("/shared/view/");
    if (response.status() >= 400 && !expectedMissingShare) runtimeErrors.push(`${label} HTTP ${response.status()}: ${response.url()}`);
  });
}
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const page = await context.newPage();
watchPage(page, "signed-in");
page.setDefaultTimeout(15_000);
await page.clock.setFixedTime(new Date("2026-12-11T05:00:00.000Z"));
await page.goto(baseURL);
await page.getByRole("button", { name: "Lewati" }).waitFor({ state: "visible" });
await page.getByRole("button", { name: "Lewati" }).click();
await page.waitForURL("**/masuk");
await page.getByRole("button", { name: "Coba akun demo" }).waitFor({ state: "visible" });
await page.getByRole("button", { name: "Coba akun demo" }).click();
await page.waitForURL("**/home");
const ids: DemoRouteIds = await page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
  return {
    account: data.accounts?.[0]?.id ?? "acc-bca",
    transaction: data.transactions?.[0]?.id ?? "missing-transaction",
    bill: data.bills?.[0]?.id ?? "missing-bill",
    budget: data.budgets?.find((item: { categoryId?: string }) => item.categoryId)?.id ?? "missing-budget",
    biz: "biz-kopi-senja",
    invoice: "missing-invoice",
    businessBill: "missing-business-bill",
    contact: "missing-contact",
  };
});
const appData = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"));
ids.budget = appData.budgets?.find((item: { categoryId?: string }) => item.categoryId)?.id ?? "missing-budget";
const businessData = createDemoBusinessData("2026-12-11");
ids.biz = businessData.workspaces[0]?.id ?? "biz-kopi-senja";
ids.invoice = businessData.invoicesByWorkspace[ids.biz]?.[0]?.id ?? "missing-invoice";
ids.businessBill = businessData.billsByWorkspace[ids.biz]?.[0]?.id ?? "missing-business-bill";
ids.contact = businessData.contactsByWorkspace?.[ids.biz]?.[0]?.id ?? "missing-contact";
await page.evaluate((seed) => localStorage.setItem("flowt:biz:v1", JSON.stringify(seed)), businessData);
const businessRoutes = [
  "ai", "sales", "sales/new", "sales/quick", `sales/${ids.invoice}`,
  "purchases", "purchases/new", `purchases/${ids.businessBill}`, "expenses/new",
  "contacts", `contacts/${ids.contact}`, "items", "cash", "reports",
  "reports/profit-loss", "reports/position", "reports/cash-flow",
  "reports/expenses", "reports/receivable-aging", "reports/payable-aging",
  "accounting/journal", "accounting/journal/new", "accounting/coa",
  "accounting/periods", "tax", "settings", "team", "more", "owner-flow", "move",
].map((path) => `/biz/${ids.biz}/${path}`);

for (const locale of captureLocales) {
  if (phase === "before") await context.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
  await page.goto(`${baseURL}/settings`);
  if (phase !== "before") {
    if (locale === "en") await page.getByRole("button", { name: "English", exact: true }).click();
    else await page.getByRole("button", { name: "Bahasa Indonesia", exact: true }).click();
    await page.waitForFunction((expected) => document.documentElement.lang === expected, locale);
  }
  for (const width of widths) {
    const height = width === 768 ? 1024 : width >= 1024 ? 800 : 844;
    await page.setViewportSize({ width, height });
    for (const { route } of captureRoutes) {
      const url = expand(route, ids);
      const isPublic = publicRoutes.has(route);
      if (isPublic) {
        const publicContext = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
        await publicContext.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
        if (["/login", "/masuk", "/daftar", "/lupa-password"].includes(route)) {
          await publicContext.addInitScript(() => localStorage.setItem("flowt:onboarding:v1", "true"));
        }
        const publicPage = await publicContext.newPage();
        watchPage(publicPage, `public ${route} ${locale} ${width}`);
        await publicPage.clock.setFixedTime(new Date("2026-12-11T05:00:00.000Z"));
        await publicPage.goto(`${baseURL}${url}`);
        await publicPage.waitForLoadState("networkidle");
        const expectedPath = route === "/login" ? "/masuk" : route === "/welcome" ? "/onboarding" : route;
        if (!["/", "/welcome"].includes(route) && new URL(publicPage.url()).pathname !== expectedPath) {
          throw new Error(`Expected ${route} to render ${expectedPath}, got ${new URL(publicPage.url()).pathname}`);
        }
        await publicPage.locator("body").waitFor({ state: "visible" });
        await mkdir(dirname(resolve(outputRoot, imagePath(route, width, locale))), { recursive: true });
        await publicPage.screenshot({ path: resolve(outputRoot, imagePath(route, width, locale)), fullPage: true, animations: "disabled" });
        await publicContext.close();
      } else {
        await page.goto(`${baseURL}${url}`);
        await page.waitForLoadState("networkidle");
        await page.locator("body").waitFor({ state: "visible" });
        await page.evaluate(() => document.fonts.ready);
        await mkdir(dirname(resolve(outputRoot, imagePath(route, width, locale))), { recursive: true });
        await page.screenshot({ path: resolve(outputRoot, imagePath(route, width, locale)), fullPage: true, animations: "disabled" });
      }
    }
    for (const route of personalOnly ? [] : businessRoutes) {
      await page.goto(`${baseURL}${route}`);
      await page.waitForLoadState("networkidle");
      await page.locator("main").first().waitFor({ state: "visible" });
      const path = resolve(outputRoot, imagePath(route, width, locale));
      await mkdir(dirname(path), { recursive: true });
      await page.screenshot({ path, fullPage: true, animations: "disabled" });
    }
  }
}

if (!routeFilter && !personalOnly) {
  const signedOutBusinessRoutes = businessRoutes;
  for (const locale of captureLocales) {
    const signedOutContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await signedOutContext.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
    await signedOutContext.addInitScript(() => localStorage.setItem("flowt:onboarding:v1", "true"));
    for (const { route } of routeFiles) {
      if (publicRoutes.has(route)) continue;
      const signedOutPage = await signedOutContext.newPage();
      watchPage(signedOutPage, `signed-out ${route} ${locale}`);
      await signedOutPage.goto(`${baseURL}${expand(route, ids)}`);
      await signedOutPage.waitForLoadState("networkidle");
      if (!route.startsWith("/dev/") && !route.startsWith("/shared/view/") && new URL(signedOutPage.url()).pathname !== "/masuk") {
        throw new Error(`Signed-out route ${route} (${locale}) did not redirect to /masuk.`);
      }
      await signedOutPage.close();
    }
    for (const route of signedOutBusinessRoutes) {
      const signedOutPage = await signedOutContext.newPage();
      watchPage(signedOutPage, `signed-out ${route} ${locale}`);
      await signedOutPage.goto(`${baseURL}${route}`);
      await signedOutPage.waitForLoadState("networkidle");
      if (new URL(signedOutPage.url()).pathname !== "/masuk") throw new Error(`Signed-out Business route ${route} (${locale}) did not redirect to /masuk.`);
      await signedOutPage.close();
    }
    await signedOutContext.close();
  }
}

await context.close();
await browser.close();
if (runtimeErrors.length) throw new Error(`UX-5 error sweep found ${runtimeErrors.length} unexpected browser/network errors:\n${runtimeErrors.join("\n")}`);
console.log(`Captured ${(captureRoutes.length + (personalOnly ? 0 : businessRoutes.length)) * widths.length * captureLocales.length} ${phase} screenshots for ${captureRoutes.length} app routes${personalOnly ? " (Personal only)" : ` plus ${businessRoutes.length} Business states`}.`);
if (!routeFilter && !personalOnly) console.log(`Error sweep passed for signed-out and signed-in routes in id/en; no pageerror, console.error, failed requests, or HTTP errors.`);
