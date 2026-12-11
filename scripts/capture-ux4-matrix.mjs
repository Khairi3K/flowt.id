import { chromium } from "@playwright/test";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";

const appRoot = resolve("src/app");
const outputRoot = resolve(process.env.FLOWT_UX4_OUTPUT_ROOT ?? process.cwd());
const phase = process.env.UX4_CAPTURE_PHASE === "before" ? "before" : "after";
const baseURL = process.env.FLOWT_BASE_URL ?? "http://localhost:3010";
const widths = [360, 390, 768, 1280];
const locales = ["id", "en"];
const captureLocales = locales;
const publicRoutes = new Set(["/", "/welcome", "/onboarding", "/login", "/masuk", "/daftar", "/lupa-password"]);
const routeFilter = process.env.FLOWT_UX4_ROUTE_FILTER;

async function findPages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? findPages(path) : entry.name === "page.tsx" ? [path] : [];
  }));
  return nested.flat();
}
function routeFor(file) {
  return `/${relative(appRoot, dirname(file)).split(sep).filter((part) => !/^\([^/]+\)$/.test(part) && !part.startsWith("@")).map((part) => part.replace(/^\[\[\.\.\.(.+)\]\]$/, ":$1?").replace(/^\[\.\.\.(.+)\]$/, ":$1*").replace(/^\[(.+)\]$/, ":$1")).join("/")}`.replace(/\/$/, "") || "/";
}
function slug(route) { return route === "/" ? "root" : route.slice(1).replaceAll("/", "__").replaceAll(":", ""); }
function expand(route, ids) {
  if (route === "/accounts/:id") return `/accounts/${ids.account}`;
  if (route === "/transactions/:id") return `/transactions/${ids.transaction}`;
  return route.replace(":billId", ids.bill).replace(":budgetId", ids.budget).replace(":token", "ux4-invalid-token");
}
function imagePath(route, width, locale) { return `docs/design/ux4/${phase}/${width}/${slug(route)}.${locale}.png`; }

const routeFiles = (await findPages(appRoot)).map((file) => ({ route: routeFor(file), file: relative(process.cwd(), file).split(sep).join("/") })).sort((a, b) => a.route.localeCompare(b.route));
const captureRoutes = routeFilter ? routeFiles.filter(({ route }) => route === routeFilter) : routeFiles;
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const page = await context.newPage();
page.setDefaultTimeout(15_000);
await page.clock.setFixedTime(new Date("2026-12-11T05:00:00.000Z"));
await page.goto(baseURL);
await page.getByRole("button", { name: "Lewati" }).waitFor({ state: "visible" });
await page.getByRole("button", { name: "Lewati" }).click();
await page.waitForURL("**/masuk");
await page.getByRole("button", { name: "Coba akun demo" }).waitFor({ state: "visible" });
await page.getByRole("button", { name: "Coba akun demo" }).click();
await page.waitForURL("**/home");
const ids = await page.evaluate(() => {
  const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
  return {
    account: data.accounts?.[0]?.id ?? "acc-bca",
    transaction: data.transactions?.[0]?.id ?? "missing-transaction",
    bill: data.bills?.[0]?.id ?? "missing-bill",
    budget: data.budgets?.find((item) => item.categoryId)?.id ?? "missing-budget",
  };
});
const appData = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"));
ids.budget = appData.budgets?.find((item) => item.categoryId)?.id ?? "missing-budget";

for (const locale of captureLocales) {
  if (phase === "before") await context.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
  await page.goto(`${baseURL}/settings`);
  if (phase !== "before") {
    if (locale === "en") await page.getByRole("button", { name: "English", exact: true }).click();
    else await page.getByRole("button", { name: "Bahasa Indonesia", exact: true }).click();
    await page.waitForFunction((expected) => document.documentElement.lang === expected, locale);
  }
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    for (const { route } of captureRoutes) {
      const url = expand(route, ids);
      const isPublic = publicRoutes.has(route);
      if (isPublic) {
        const publicContext = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
        await publicContext.addCookies([{ name: "flowt-locale", value: locale, url: baseURL }]);
        if (["/login", "/masuk", "/daftar", "/lupa-password"].includes(route)) {
          await publicContext.addInitScript(() => localStorage.setItem("flowt:onboarding:v1", "true"));
        }
        const publicPage = await publicContext.newPage();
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
  }
}

const coveragePath = resolve(outputRoot, "docs/design/ux4/coverage.json");
try {
  const coverage = JSON.parse(await readFile(coveragePath, "utf8"));
  const old = new Map(coverage.routes.map((item) => [item.file, item]));
  coverage.routes = routeFiles.map(({ route, file }) => {
    const item = old.get(file) ?? { route, file, screenshots: {} };
    item.route = route;
    if (routeFilter && route !== routeFilter) return item;
    for (const viewport of widths) {
      item.screenshots ??= {};
      item.screenshots[phase] ??= {};
      item.screenshots[phase][viewport] = Object.fromEntries(locales.map((locale) => [locale, captureLocales.includes(locale) ? [imagePath(route, viewport, locale)] : []]));
    }
    return item;
  });
  await writeFile(coveragePath, `${JSON.stringify(coverage, null, 2)}\n`);
} catch {
  // Baseline worktrees may predate the UX-4 coverage manifest.
}
await context.close();
await browser.close();
console.log(`Captured ${captureRoutes.length * widths.length * captureLocales.length} ${phase} screenshots for ${captureRoutes.length} routes.`);
