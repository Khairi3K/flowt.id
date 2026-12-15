import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const captures = resolve("docs/design/biz3/iterations");

async function loginDemo(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function createBusiness(page: Page, seedData = true) {
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Kanca Karya");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Jasa").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Belum tahu").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("5000000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page).toHaveURL(/\/biz\/biz-/);
  const href = new URL(page.url()).pathname;
  const id = href.split("/")[2] ?? "";
  if (seedData) {
    await page.goto(`/biz/${id}/settings`);
    await page.getByRole("button", { name: "Isi data awal" }).click();
    await expect(page.getByRole("status")).toHaveText("Data awal dimuat.");
  }
  return seedData ? "/biz/biz-studio-lentera" : `/biz/${id}`;
}

test("BIZ-3 Home visual review, balance controls, and business keypad", async ({ page }) => {
  test.setTimeout(60_000);
  await mkdir(resolve(captures, "round-3"), { recursive: true });
  const motionFrames = resolve("docs/design/biz3/motion");
  await mkdir(motionFrames, { recursive: true });
  await loginDemo(page);
  const href = await createBusiness(page);
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto(href);
    await expect(page.getByRole("heading", { name: "Studio Lentera" })).toBeVisible();
    await expect(page.locator("[data-headline='business-cash-balance']")).toBeVisible();
    await expect(page.locator("[data-star='business-cash-balance']")).toHaveCSS("font-size", "48px");
    await expect(page.locator('[data-star="business-cash-balance"]')).toHaveCount(1);
    if (viewport.width === 390) await page.screenshot({ path: resolve(motionFrames, "hero-expanded-390.png"), animations: "disabled" });
    const audit = await new AxeBuilder({ page }).analyze();
    expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
    await page.screenshot({ path: resolve(captures, `round-3/${viewport.width}.png`), fullPage: true, animations: "disabled" });
    if (viewport.width === 390) {
      await page.getByRole("button", { name: "Sembunyikan saldo" }).click();
      await expect(page.locator("[data-headline='business-cash-balance']")).toContainText("••••••");
      await page.getByRole("button", { name: "Tampilkan saldo" }).click();
      const chart = page.getByRole("slider", { name: /Grafik saldo/ });
      await chart.focus();
      const lastPoint = Number(await chart.getAttribute("aria-valuenow"));
      await page.keyboard.press("ArrowLeft");
      await expect(chart).toHaveAttribute("aria-valuenow", String(lastPoint - 1));
      await page.screenshot({ path: resolve(motionFrames, "chart-scrubbed-390.png"), animations: "disabled" });
      await page.getByRole("button", { name: "7 hari" }).click();
      await expect(page.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "true");
      await page.evaluate(() => window.scrollTo(0, 360));
      await expect(page.locator(".biz-home-page")).toHaveClass(/is-compact/);
      await expect.poll(() => page.locator(".biz-home-bar").evaluate((element) => element.getBoundingClientRect().top)).toBe(0);
      await expect.poll(() => page.locator(".biz-home-bar").evaluate((element) => element.getBoundingClientRect().height)).toBe(64);
      await expect(page.locator(".biz-home-bar__balance")).toBeVisible();
      await expect(page.locator(".biz-home-tools")).toBeHidden();
      await page.screenshot({ path: resolve(motionFrames, "hero-compact-390.png"), animations: "disabled" });
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }
  await page.goto("/biz/biz-studio-lentera/sales/quick");
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Nominal" })).toHaveValue("12");
  await page.screenshot({ path: resolve("docs/design/biz3/motion/keypad-12-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Hapus digit terakhir" }).click();
  await expect(page.getByRole("textbox", { name: "Nominal" })).toHaveValue("1");
  await page.getByRole("button", { name: "Kosongkan nominal" }).click();
  await expect(page.getByRole("textbox", { name: "Nominal" })).toHaveValue("");
});

test("BIZ-3 key business routes fit the new visual frame", async ({ page }) => {
  test.setTimeout(60_000);
  const capturesForRoutes = resolve("docs/design/biz3/routes");
  await mkdir(capturesForRoutes, { recursive: true });
  await loginDemo(page);
  await createBusiness(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["id", "en"] as const) {
    if (locale === "en") await page.context().addCookies([{ name: "flowt-locale", value: "en", url: "http://localhost:3010" }]);
    for (const route of ["sales", "purchases", "sales/quick", "reports", "cash", "more", "ai", "workbooks"]) {
      await page.goto(`/biz/biz-studio-lentera/${route}`);
      await expect(page.locator(".business-shell[data-app='business']")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      if (locale === "en") await expect(page.locator("body")).not.toContainText(/\b(?:belum|dan|yang|catat|ringkas|bulan ini|lihat semua)\b/i);
      const audit = await new AxeBuilder({ page }).analyze();
      expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious"), `${locale}:${route}`).toEqual([]);
      await page.screenshot({ path: resolve(capturesForRoutes, `${route.replaceAll("/", "-")}-${locale}-390.png`), fullPage: true, animations: "disabled" });
      if (route === "sales" && locale === "id") {
        const invoiceHref = await page.locator(".biz-list-row").first().getAttribute("href");
        if (invoiceHref) {
          await page.goto(invoiceHref);
          await page.screenshot({ path: resolve("docs/design/biz3/motion/invoice-detail-390.png"), animations: "disabled" });
        }
      }
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/biz/biz-studio-lentera");
  const duration = await page.locator(".biz-home-hero").evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration));
  expect(duration).toBeLessThanOrEqual(0.01);
});

test("BIZ-3 new workspace has an intentional empty graph and starter state", async ({ page }) => {
  const capturesForRoutes = resolve("docs/design/biz3/routes");
  await mkdir(capturesForRoutes, { recursive: true });
  await loginDemo(page);
  const href = await createBusiness(page, false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(href);
  await expect(page.getByText("Grafik saldo muncul setelah ada transaksi kas.")).toBeVisible();
  await expect(page.getByText("Langkah awal")).toBeVisible();
  await expect(page.locator(".biz-home-page")).toHaveCSS("opacity", "1");
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  const fullHomeHeight = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await page.setViewportSize({ width: 390, height: fullHomeHeight });
  await page.screenshot({ path: resolve(capturesForRoutes, "home-new-390.png"), fullPage: true, animations: "disabled" });
});

test("BIZ-3 demo Home shows Kanca Karya with the full page and bottom dock", async ({ page }) => {
  const capturesForRoutes = resolve("docs/design/biz3/routes");
  await mkdir(capturesForRoutes, { recursive: true });
  await loginDemo(page);
  const href = await createBusiness(page);
  await page.evaluate(() => {
    const dataset = JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}") as {
      workspaces?: Array<{ id: string; name: string; profile?: { name: string } }>;
    };
    const workspace = dataset.workspaces?.find(({ id }) => id === "biz-studio-lentera");
    if (!workspace) throw new Error("Seeded business workspace missing");
    workspace.name = "Kanca Karya";
    if (workspace.profile) workspace.profile.name = "Kanca Karya";
    localStorage.setItem("flowt:biz:v1", JSON.stringify(dataset));
  });
  await page.context().addCookies([{ name: "flowt-locale", value: "en", url: "http://localhost:3010" }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(href);
  await expect(page.getByRole("heading", { name: "Kanca Karya" })).toBeVisible();
  await expect(page.getByText("Needs attention")).toBeVisible();
  const fullHomeHeight = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await page.setViewportSize({ width: 390, height: fullHomeHeight });
  await page.screenshot({ path: resolve(capturesForRoutes, "home-demo-390.png"), fullPage: true, animations: "disabled" });
});

test("BIZ-3 captures a promotional English Flowt AI workbook preview", async ({ page }) => {
  test.setTimeout(90_000);
  const capturesForRoutes = resolve("docs/design/biz3/routes");
  await mkdir(capturesForRoutes, { recursive: true });
  await loginDemo(page);
  const href = await createBusiness(page);
  await page.context().addCookies([{ name: "flowt-locale", value: "en", url: "http://localhost:3010" }]);
  await page.evaluate(() => {
    const dataset = JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}") as { workspaces?: Array<{ id: string; name: string; profile?: { name: string } }> };
    const workspace = dataset.workspaces?.find(({ id }) => id === "biz-studio-lentera");
    if (!workspace) throw new Error("Seeded business workspace missing");
    workspace.name = "Kanca Karya";
    if (workspace.profile) workspace.profile.name = "Kanca Karya";
    localStorage.setItem("flowt:biz:v1", JSON.stringify(dataset));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(href.replace("/biz/biz-studio-lentera", "/biz/biz-studio-lentera/ai"));
  await page.getByRole("button", { name: /Connect a workbook/ }).first().click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: /Connect.*workbook/ }).last().click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByRole("button", { name: "Fill budget actuals from journals", exact: true }).click();
  await expect(page.getByRole("button", { name: /Apply \d+ empty cells/ })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 1040 });
  await page.screenshot({ path: resolve(capturesForRoutes, "ai-demo-en-390.png"), animations: "disabled" });
});

test("BIZ-3 dense workspace keeps long names and 12-digit totals contained", async ({ page }) => {
  const capturesForRoutes = resolve("docs/design/biz3/routes");
  await mkdir(capturesForRoutes, { recursive: true });
  await loginDemo(page);
  await createBusiness(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const workspaceId = "biz-studio-lentera";
  await page.evaluate((id) => {
    const storageKey = "flowt:biz:v1";
    const dataset = JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Record<string, unknown>;
    const workspaces = dataset.workspaces as Array<{ id: string; name: string; profile: { name: string } }>;
    const workspace = workspaces.find((item) => item.id === id);
    if (!workspace) throw new Error("Dense test workspace missing");
    workspace.name = "Studio Lentera Usaha Dengan Nama Sangat Panjang Untuk Uji Tata Letak";
    workspace.profile.name = workspace.name;
    const invoicesByWorkspace = dataset.invoicesByWorkspace as Record<string, Array<Record<string, unknown>>>;
    const invoices = invoicesByWorkspace[id] ?? [];
    invoicesByWorkspace[id] = Array.from({ length: invoices.length * 10 }, (_, index) => {
      const original = invoices[index % invoices.length] ?? {};
      return { ...original, id: `dense-invoice-${index}`, contactName: `Pelanggan Uji Nama Panjang ${String(index).padStart(3, "0")} Studio Sentosa Mandiri`, totalMinor: 999_999_999_999, paidMinor: 0 };
    });
    const billsByWorkspace = dataset.billsByWorkspace as Record<string, Array<Record<string, unknown>>>;
    const bills = billsByWorkspace[id] ?? [];
    billsByWorkspace[id] = Array.from({ length: bills.length * 10 }, (_, index) => {
      const original = bills[index % bills.length] ?? {};
      return { ...original, id: `dense-bill-${index}`, contactName: `Pemasok Uji Nama Panjang ${String(index).padStart(3, "0")} Karya Nusantara Sentosa`, totalMinor: 999_999_999_999, paidMinor: 0 };
    });
    localStorage.setItem(storageKey, JSON.stringify(dataset));
  }, workspaceId);
  await page.goto(`/biz/${workspaceId}`);
  await expect(page.getByRole("heading", { name: /Studio Lentera Usaha Dengan Nama/ })).toBeVisible();
  await expect(page.locator(".biz-home-hero h1 span").first()).toHaveCSS("text-overflow", "ellipsis");
  const homeAudit = await new AxeBuilder({ page }).analyze();
  expect(homeAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.screenshot({ path: resolve(capturesForRoutes, "home-dense-390.png"), fullPage: true, animations: "disabled" });
  await page.goto(`/biz/${workspaceId}/sales`);
  await expect(page.locator(".biz-list-row")).toHaveCount(50);
  const listAudit = await new AxeBuilder({ page }).analyze();
  expect(listAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.screenshot({ path: resolve(capturesForRoutes, "sales-dense-390.png"), fullPage: true, animations: "disabled" });
});

test("BIZ-3 invoice and contact detail routes resolve from their list links", async ({ page }) => {
  await loginDemo(page);
  await createBusiness(page);
  const workspaceId = "biz-studio-lentera";
  await page.goto(`/biz/${workspaceId}/sales`);
  const invoiceRow = page.locator(".biz-list-row").first();
  const invoiceName = (await invoiceRow.locator(".biz-list-row__main strong").textContent())?.trim();
  const invoiceHref = await invoiceRow.getAttribute("href");
  expect(invoiceHref).toBeTruthy();
  await page.goto(invoiceHref!);
  await expect(page.getByRole("heading", { name: invoiceName ?? "" })).toBeVisible();

  await page.goto(`/biz/${workspaceId}/contacts`);
  const contactLink = page.locator(`a[href^="/biz/${workspaceId}/contacts/"]`).first();
  const contactName = (await contactLink.textContent())?.trim();
  const contactHref = await contactLink.getAttribute("href");
  expect(contactHref).toBeTruthy();
  await page.goto(contactHref!);
  await expect(page.getByRole("heading", { name: contactName ?? "" })).toBeVisible();
});

test("BIZ-3 new and dense state captures cover key routes, locales, and widths", async ({ page }) => {
  test.setTimeout(600_000);
  const output = resolve("docs/design/biz3/states");
  const widths = [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }];
  await mkdir(output, { recursive: true });
  await loginDemo(page);

  const newWorkspace = await createBusiness(page, false);
  const newId = newWorkspace.split("/")[2] ?? "";
  for (const locale of ["id", "en"] as const) {
    await page.context().addCookies([{ name: "flowt-locale", value: locale, url: "http://localhost:3010" }]);
    for (const viewport of widths) {
      await page.setViewportSize(viewport);
      for (const [name, suffix] of [["home", ""], ["sales", "/sales"], ["purchases", "/purchases"]] as const) {
        await page.goto(`/biz/${newId}${suffix}`);
        await expect(page.locator("#biz-main")).toBeVisible();
        await page.screenshot({ path: resolve(output, `new/${locale}/${name}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
      }
    }
  }

  await page.context().addCookies([{ name: "flowt-locale", value: "id", url: "http://localhost:3010" }]);
  await page.goto("/home");
  await createBusiness(page);
  const workspaceId = "biz-studio-lentera";
  await page.evaluate((id) => {
    const dataset = JSON.parse(localStorage.getItem("flowt:biz:v1") ?? "{}") as Record<string, unknown>;
    const workspaces = dataset.workspaces as Array<{ id: string; name: string; profile: { name: string } }>;
    const workspace = workspaces.find((item) => item.id === id);
    if (!workspace) throw new Error("Dense test workspace missing");
    workspace.name = "Studio Lentera Usaha Dengan Nama Sangat Panjang Untuk Uji Tata Letak";
    workspace.profile.name = workspace.name;
    for (const key of ["invoicesByWorkspace", "billsByWorkspace"] as const) {
      const records = (dataset[key] as Record<string, Array<Record<string, unknown>>>)[id] ?? [];
      (dataset[key] as Record<string, Array<Record<string, unknown>>>)[id] = Array.from({ length: records.length * 10 }, (_, index) => {
        const original = records[index % records.length] ?? {};
        return { ...original, id: `matrix-${key}-${index}`, contactName: `Nama Mitra Panjang ${String(index).padStart(3, "0")} Sentosa Nusantara`, totalMinor: 999_999_999_999, paidMinor: 0 };
      });
    }
    localStorage.setItem("flowt:biz:v1", JSON.stringify(dataset));
  }, workspaceId);
  for (const locale of ["id", "en"] as const) {
    await page.context().addCookies([{ name: "flowt-locale", value: locale, url: "http://localhost:3010" }]);
    for (const viewport of widths) {
      await page.setViewportSize(viewport);
      for (const [name, suffix] of [["home", ""], ["sales", "/sales"], ["purchases", "/purchases"]] as const) {
        await page.goto(`/biz/${workspaceId}${suffix}`);
        await expect(page.locator("#biz-main")).toBeVisible();
        if (viewport.width === 390) {
          const audit = await new AxeBuilder({ page }).analyze();
          expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
        }
        await page.screenshot({ path: resolve(output, `dense/${locale}/${name}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
      }
    }
  }
});

test("BIZ-3 Home scroll stays stable under 4x CPU throttling", async ({ page }) => {
  await loginDemo(page);
  const href = await createBusiness(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const metrics = { longTasks: [] as number[], cls: 0 };
    (window as unknown as { __bizMetrics: typeof metrics }).__bizMetrics = metrics;
    new PerformanceObserver((list) => {
      const target = (window as unknown as { __bizMetrics: typeof metrics }).__bizMetrics;
      target.longTasks.push(...list.getEntries().map((entry) => entry.duration));
    }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((list) => {
      const target = (window as unknown as { __bizMetrics: typeof metrics }).__bizMetrics;
      type LayoutShiftEntry = PerformanceEntry & { hadRecentInput: boolean; value: number };
      target.cls += list.getEntries().filter((entry) => !(entry as LayoutShiftEntry).hadRecentInput).reduce((sum, entry) => sum + (entry as LayoutShiftEntry).value, 0);
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(href);
  await expect(page.locator(".biz-home-page")).toBeVisible();
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => { (window as unknown as { __bizMetrics: { longTasks: number[]; cls: number } }).__bizMetrics = { longTasks: [], cls: 0 }; });
  await page.evaluate(async () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y <= max; y += 140) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise<void>((resolveFrame) => requestAnimationFrame(() => resolveFrame()));
    }
    await new Promise((resolveTimer) => setTimeout(resolveTimer, 300));
  });
  const metrics = await page.evaluate(() => (window as unknown as { __bizMetrics: { longTasks: number[]; cls: number } }).__bizMetrics);
  console.log("BIZ-3 4x scroll metrics", JSON.stringify(metrics));
  expect(metrics.longTasks.filter((duration) => duration > 50).length).toBeLessThanOrEqual(2);
  expect(metrics.cls).toBeLessThan(0.05);
  await session.detach();
});

test("BIZ-3 Personal home remains outside the Business token scope", async ({ page }) => {
  await loginDemo(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home");
  await expect(page.locator("[data-app='business']")).toHaveCount(0);
  await page.screenshot({ path: resolve("docs/design/biz3/routes/personal-home-390.png"), animations: "disabled" });
});
