import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const output = resolve(process.env.FLOWT_AUDIT_REPORT ?? "docs/design/audit/audit-report.json");
const privateRoutes = [
  "/home", "/expenses", "/budget", "/transactions", "/accounts", "/reports",
  "/bills", "/targets", "/assistant", "/settings", "/help", "/premium", "/recap",
  "/add", "/add?tab=ai", "/add?tab=upload", "/add/review", "/accounts/new", "/accounts/",
  "/transactions/", "/budget/", "/bills/", "/shared", "/shared/view/invalid", "/settings/about", "/dev/components", "/dev/directions", "/dev/home-preview",
  "/dev/expenses-preview", "/dev/transactions-preview", "/ux-audit-not-found",
];
const publicRoutes = ["/", "/welcome", "/onboarding", "/login", "/masuk", "/daftar", "/lupa-password"];
const viewports = [
  { name: "320x568", width: 320, height: 568 },
  { name: "360x740", width: 360, height: 740 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "844x390", width: 844, height: 390 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

type AuditEntry = {
  route: string;
  viewport: string;
  redirectedTo: string;
  metrics: unknown;
  axe: unknown[];
};

async function loginDemo(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function auditRoute(page: Page, target: string, viewport: (typeof viewports)[number], report: AuditEntry[]) {
  await page.setViewportSize(viewport);
  await page.goto(target);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  const metrics = await page.evaluate(async () => {
    const width = window.innerWidth;
    const visible = [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden");
    const isScreenReaderOnly = (node: HTMLElement) => node.classList.contains("sr-only");
    const hasHorizontalScroller = (node: HTMLElement) => {
      let parent = node.parentElement;
      while (parent && parent !== document.body) {
        const overflow = getComputedStyle(parent).overflowX;
        if (overflow === "auto" || overflow === "scroll") return true;
        parent = parent.parentElement;
      }
      return false;
    };
    const hasClippedAncestor = (node: HTMLElement) => {
      let parent = node.parentElement;
      while (parent && parent !== document.body) {
        const style = getComputedStyle(parent);
        if (["hidden", "clip"].includes(style.overflowX) || ["hidden", "clip"].includes(style.overflow)) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    const outside = visible.flatMap((node) => {
      const rect = node.getBoundingClientRect();
      if (isScreenReaderOnly(node) || node.closest("svg") || hasHorizontalScroller(node) || hasClippedAncestor(node) || rect.width === 0 || rect.height === 0) return [];
      return rect.left < -3 || rect.right > width + 3
        ? [{ tag: node.tagName.toLowerCase(), className: String(node.className).slice(0, 80), left: Math.round(rect.left), right: Math.round(rect.right) }]
        : [];
    }).slice(0, 20);
    const clipped = visible.flatMap((node) => {
      if (isScreenReaderOnly(node) || node.closest("svg") || node.children.length > 0 || !node.textContent?.trim()) return [];
      const style = getComputedStyle(node);
      const hasClip = style.overflowX === "hidden" || style.overflowX === "clip" || style.overflow === "hidden";
      if (!hasClip || node.scrollWidth <= node.clientWidth + 1) return [];
      const intentional = style.textOverflow === "ellipsis" || Number.parseInt(style.getPropertyValue("-webkit-line-clamp") || "0", 10) > 0;
      return intentional ? [] : [{ tag: node.tagName.toLowerCase(), text: node.textContent.trim().slice(0, 70), width: node.clientWidth, scrollWidth: node.scrollWidth }];
    }).slice(0, 20);
    const smallTargets = width > 640 ? [] : [...document.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [role="button"]')]
      .filter((node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden" && !isScreenReaderOnly(node))
      .filter((node) => !(node.tagName === "A" && node.closest("p")))
      .flatMap((node) => {
        const label = node.matches('input[type="checkbox"]') ? node.closest("label") : null;
        const rect = (label ?? node).getBoundingClientRect();
        return rect.width < 44 || rect.height < 44
          ? [{ tag: node.tagName.toLowerCase(), label: (node.getAttribute("aria-label") || node.textContent || "").trim().slice(0, 60), width: Math.round(rect.width), height: Math.round(rect.height) }]
          : [];
      }).slice(0, 30);
    const counts = { fontSize: new Map<string, number>(), radius: new Map<string, number>(), shadow: new Map<string, number>(), spacing: new Map<string, number>() };
    const tokenShadows = ["--shadow-card", "--shadow-popover", "--shadow-nav", "--shadow-tile-inset"].map((name) => {
      const probe = document.createElement("div");
      probe.style.boxShadow = `var(${name})`;
      document.body.append(probe);
      const value = getComputedStyle(probe).boxShadow;
      probe.remove();
      return value;
    });
    const add = (map: Map<string, number>, value: string) => map.set(value, (map.get(value) ?? 0) + 1);
    for (const node of visible) {
      const style = getComputedStyle(node);
      add(counts.fontSize, style.fontSize);
      add(counts.radius, style.borderRadius);
      add(counts.shadow, style.boxShadow);
      const autoCentered = node.classList.contains("mx-auto") || node.classList.contains("bottom-nav__list") || node.classList.contains("add-experience");
      for (const value of [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft, style.marginTop, ...(autoCentered ? [] : [style.marginRight, style.marginLeft]), style.marginBottom, style.rowGap, style.columnGap]) add(counts.spacing, value);
    }
    const fontScale = new Set(["12px", "14px", "16px", "20px", "24px", "28px", "32px", "36px"]);
    const isFontScaleValue = (value: string) => {
      const amount = Number.parseFloat(value);
      return fontScale.has(value) || (amount >= 24 && amount <= 36);
    };
    const radiusScale = new Set(["0px", "8px", "12px", "16px", "20px", "24px", "9999px"]);
    const spacingSamples = visible.flatMap((node) => {
      if (isScreenReaderOnly(node) || node.closest("svg")) return [];
      const style = getComputedStyle(node);
      const autoCentered = node.classList.contains("mx-auto") || node.classList.contains("bottom-nav__list") || node.classList.contains("add-experience");
      const details = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginBottom", "rowGap", "columnGap"] as const;
      const horizontalMargins = autoCentered ? [] : ["marginRight", "marginLeft"] as const;
      return [...details, ...horizontalMargins].flatMap((property) => {
        const value = style[property]; const amount = Number.parseFloat(value);
        if (!Number.isFinite(amount) || amount === 0 || amount % 4 === 0) return [];
        return [{ tag: node.tagName.toLowerCase(), className: String(node.className).slice(0, 70), property, value, text: node.textContent?.trim().slice(0, 35) }];
      });
    }).slice(0, 20);
    const spacingOut = [...counts.spacing].filter(([value]) => {
      const amount = Number.parseFloat(value);
      return Number.isFinite(amount) && amount > 0 && amount % 4 !== 0;
    });
    const fixed = visible.filter((node) => ["fixed", "sticky"].includes(getComputedStyle(node).position));
    const fixedOverlaps = fixed.flatMap((left, index) => fixed.slice(index + 1).flatMap((right) => {
      if (left.contains(right) || right.contains(left)) return [];
      const a = left.getBoundingClientRect(); const b = right.getBoundingClientRect();
      const overlap = Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
      return overlap ? [{ left: left.className.toString().slice(0, 60), right: right.className.toString().slice(0, 60) }] : [];
    }));
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const page = document.querySelector<HTMLElement>("#main-content > main, #main-content > section, #main-content > .flowt-page");
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const navRect = nav && getComputedStyle(nav).display !== "none" ? nav.getBoundingClientRect() : undefined;
    const lastContent = page?.lastElementChild?.getBoundingClientRect();
    const bottomContentOverlap = Boolean(navRect && lastContent && lastContent.bottom > navRect.top + 1 && lastContent.top < navRect.bottom - 1);
    window.scrollTo(0, 0);
    return {
      viewportWidth: width,
      scrollWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > width,
      outsideViewport: outside,
      clippedText: clipped,
      smallTargets,
      fixedOverlaps,
      bottomContentOverlap,
      nonScale: {
        fontSize: [...counts.fontSize].filter(([value]) => !isFontScaleValue(value)),
        radius: [...counts.radius].filter(([value]) => value.split(/\s+/).some((corner) => {
          const amount = Number.parseFloat(corner);
          return !radiusScale.has(corner) && corner !== "50%" && !(Number.isFinite(amount) && amount >= 9999);
        })),
        spacing: spacingOut,
        spacingSamples,
        shadows: [...counts.shadow].filter(([value]) => value !== "none" && !value.includes("rgba(0, 0, 0, 0)") && !tokenShadows.some((token) => value.includes(token))),
      },
      computedStyleSamples: {
        fontSize: [...counts.fontSize],
        radius: [...counts.radius],
        shadow: [...counts.shadow],
        spacing: [...counts.spacing],
      },
      cls: (window as Window & { __flowtCLS?: number }).__flowtCLS ?? 0,
    };
  });
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  report.push({ route: target, viewport: viewport.name, redirectedTo: new URL(page.url()).pathname, metrics, axe: axe.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) })) });
}

test("audit seluruh route, layout, dan axe pada viewport utama", async ({ browser }) => {
  test.setTimeout(15 * 60_000);
  const demoContext = await browser.newContext({ viewport: viewports[1] });
  const page = await demoContext.newPage();
  await page.addInitScript(() => {
    (window as Window & { __flowtCLS?: number }).__flowtCLS = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) (window as Window & { __flowtCLS?: number }).__flowtCLS! += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  await loginDemo(page);
  const ids = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return {
      account: data.accounts?.[0]?.id ?? "acc-bca",
      transaction: data.transactions?.[0]?.id ?? "missing-transaction",
      bill: data.bills?.[0]?.id ?? "missing-bill",
      budget: data.budgets?.toSorted((a: { month: string }, b: { month: string }) => b.month.localeCompare(a.month)).find((item: { categoryId: string | null }) => item.categoryId)?.id ?? "missing-budget",
    };
  });
  const report: AuditEntry[] = [];
  for (const viewport of viewports) {
    for (const route of privateRoutes) {
      const target = route === "/transactions/" ? `/transactions/${ids.transaction}`
        : route === "/accounts/" ? `/accounts/${ids.account}`
          : route === "/budget/" ? `/budget/${ids.budget}`
            : route === "/bills/" ? `/bills/${ids.bill}` : route;
      await auditRoute(page, target, viewport, report);
    }
  }
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Bisnis Audit Responsif");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Belum tahu").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("0");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page).toHaveURL(/\/biz\/biz-/);
  const auditWorkspaceId = new URL(page.url()).pathname.split("/")[2] ?? "";
  await page.goto(`/biz/${auditWorkspaceId}/settings`);
  await page.getByRole("button", { name: "Muat data demo bisnis" }).click();
  await expect(page.getByRole("status")).toHaveText("Data demo dimuat.");
  const businessId = "biz-studio-lentera";
  const businessRoutes = [
    "/biz/new", `/biz/${businessId}`, `/biz/${businessId}/sales`, `/biz/${businessId}/sales/new`, `/biz/${businessId}/sales/quick`,
    `/biz/${businessId}/sales/${businessId}:overdue`, `/biz/${businessId}/sales/recurring`, `/biz/${businessId}/purchases`,
    `/biz/${businessId}/purchases/new`, `/biz/${businessId}/purchases/${businessId}:bill-current`, `/biz/${businessId}/expenses/new`,
    `/biz/${businessId}/cash`, `/biz/${businessId}/cash/reconcile`, `/biz/${businessId}/contacts`, `/biz/${businessId}/contacts/${businessId}:customer`,
    `/biz/${businessId}/items`, `/biz/${businessId}/reports`, `/biz/${businessId}/reports/profit-loss`, `/biz/${businessId}/reports/position`,
    `/biz/${businessId}/reports/cash-flow`, `/biz/${businessId}/reports/receivable-aging`, `/biz/${businessId}/reports/payable-aging`,
    `/biz/${businessId}/reports/expenses`, `/biz/${businessId}/accounting/journal`, `/biz/${businessId}/accounting/journal/new`,
    `/biz/${businessId}/accounting/coa`, `/biz/${businessId}/accounting/periods`, `/biz/${businessId}/tax`, `/biz/${businessId}/ai`,
    `/biz/${businessId}/ai/review`, `/biz/${businessId}/team`, `/biz/${businessId}/plan`, `/biz/${businessId}/shared`,
    `/biz/${businessId}/budget`, `/biz/${businessId}/owner-flow`, `/biz/${businessId}/move`, `/biz/${businessId}/settings`, `/biz/${businessId}/more`,
  ];
  for (const viewport of viewports) {
    for (const route of businessRoutes) await auditRoute(page, route, viewport, report);
  }
  await demoContext.close();

  const publicContext: BrowserContext = await browser.newContext({ viewport: viewports[1] });
  const publicPage = await publicContext.newPage();
  await publicPage.addInitScript(() => {
    const authRoute = ["/login", "/masuk", "/daftar", "/lupa-password"].includes(window.location.pathname);
    localStorage.setItem("flowt:onboarding:v1", String(authRoute));
  });
  await publicPage.addInitScript(() => {
    (window as Window & { __flowtCLS?: number }).__flowtCLS = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) (window as Window & { __flowtCLS?: number }).__flowtCLS! += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await publicPage.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  for (const viewport of viewports) {
    for (const route of publicRoutes) await auditRoute(publicPage, route, viewport, report);
  }
  await publicContext.close();
  await mkdir(resolve("docs/design/audit"), { recursive: true });
  await writeFile(output, JSON.stringify({ generatedAt: "2026-12-09T05:00:00.000Z", routes: report }, null, 2));
  expect(report).toHaveLength((privateRoutes.length + publicRoutes.length + businessRoutes.length) * viewports.length);
  console.log(`Audit tersimpan: ${output} (${report.length} pasangan route/viewport)`);
});
