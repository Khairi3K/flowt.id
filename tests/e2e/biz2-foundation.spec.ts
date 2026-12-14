import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const evidence = resolve("docs/design/biz2/after/step1");

test("BIZ-2 mode switcher and shared navigation fit private Home", async ({ page }) => {
  await mkdir(evidence, { recursive: true });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);

  for (const viewport of [
    { width: 360, height: 740 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/home");
    if (viewport.width < 1024) await expect(page.locator(".bottom-nav")).toBeVisible();
    else await expect(page.locator(".bottom-nav")).toBeHidden();
    await page.screenshot({ path: resolve(evidence, `personal-home-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    if (viewport.width === 390) {
      const trigger = page.getByRole("button", { name: /Ganti mode/ });
      await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
      const style = await trigger.evaluate((element) => {
        const css = getComputedStyle(element);
        return { background: css.backgroundColor, border: css.borderWidth, shadow: css.boxShadow, height: element.getBoundingClientRect().height };
      });
      expect(style).toMatchObject({ background: "rgba(0, 0, 0, 0)", border: "0px", shadow: "none" });
      expect(style.height).toBeGreaterThanOrEqual(44);
      await trigger.click();
      const menu = page.getByRole("menu");
      await expect(menu.getByRole("menuitemradio")).toHaveCount(2);
      await expect(page.getByRole("menuitemradio", { name: "Flowt", exact: true })).toHaveAttribute("aria-checked", "true");
      const placement = await page.evaluate(() => {
        const triggerRect = document.querySelector(".brand-switch__trigger")!.getBoundingClientRect();
        const menuRect = document.querySelector(".brand-switch__menu")!.getBoundingClientRect();
        return { leftDelta: Math.abs(triggerRect.left - menuRect.left), topGap: menuRect.top - triggerRect.bottom };
      });
      expect(placement.leftDelta).toBeLessThanOrEqual(1);
      expect(placement.topGap).toBe(8);
      await page.screenshot({ path: resolve(evidence, "mode-menu-390.png"), animations: "disabled" });
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      const addLayout = await page.evaluate(() => {
        const glyph = document.querySelector(".bottom-nav__add-glyph")?.getBoundingClientRect();
        const label = document.querySelector(".bottom-nav__add > span:last-child")?.getBoundingClientRect();
        return glyph && label ? { overlap: glyph.top < label.bottom && glyph.bottom > label.top, gap: label.top - glyph.bottom } : null;
      });
      expect(addLayout).not.toBeNull();
      expect(addLayout?.overlap).toBe(false);
      expect(addLayout?.gap).toBeGreaterThanOrEqual(6);
      const audit = await new AxeBuilder({ page }).analyze();
      expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    }
  }
});

test("BIZ-2 reusable business components are visible, responsive, and accessible", async ({ page }) => {
  const components = resolve("docs/design/biz2/after/step2");
  await mkdir(components, { recursive: true });
  for (const viewport of [{ width: 360, height: 740 }, { width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/dev/components");
    await expect(page.getByRole("heading", { name: "Flowt for Business" })).toBeVisible();
    await expect(page.getByText("Terlambat", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Ruang Karya", { exact: false }).first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    if (viewport.width === 390) {
      const audit = await new AxeBuilder({ page }).include('section[aria-labelledby="biz-components-title"]').analyze();
      expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    }
    await page.screenshot({ path: resolve(components, `components-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }
});

test("BIZ-2 Home presents new, running, and dense business data", async ({ page }) => {
  test.setTimeout(90_000);
  const homeEvidence = resolve("docs/design/biz2/after/step3");
  await mkdir(homeEvidence, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-14T04:00:00.000Z") });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Studio Lentera Baru");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("10.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page.getByRole("heading", { name: "Studio Lentera Baru" })).toBeVisible();
  for (const locale of ["id", "en"] as const) {
    await page.evaluate((lang) => { document.cookie = `flowt-locale=${lang}; path=/`; }, locale);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Studio Lentera Baru" })).toBeVisible();
    await expect(page.locator('[data-headline="business-cash-balance"]')).toHaveCount(1);
    await expect(page.locator(".biz-home-content > .biz-home-section")).toHaveCount(4);
    await expect(page.locator(".biz-quick-actions")).toHaveCount(0);
    const zeroCount = await page.getByText(/Rp0\b/).count();
    expect(zeroCount).toBeLessThanOrEqual(2);
    await expect(page.getByText(/demo|biz-studio|2026-\d\d-\d\d/i)).toHaveCount(0);
    const viewportAudit = await new AxeBuilder({ page }).analyze();
    expect(viewportAudit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
    await page.screenshot({ path: resolve(homeEvidence, `new-${locale}-390.png`), fullPage: true, animations: "disabled" });
    if (locale === "id") {
      await page.getByRole("button", { name: "7 hari" }).click();
      await expect(page.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "true");
      await page.getByRole("button", { name: "30 hari" }).click();
      await page.getByRole("button", { name: "Tambah", exact: true }).click();
      await expect(page.getByRole("dialog").getByRole("link")).toHaveCount(7);
      await page.keyboard.press("Escape");
    }
    for (const viewport of [{ width: 360, height: 740 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(viewport);
      const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
      await page.screenshot({ path: resolve(homeEvidence, `new-${locale}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    }
    await page.setViewportSize({ width: 390, height: 844 });
  }

  const overviewHref = await page.locator('nav[aria-label="Business main navigation"] a').first().getAttribute("href");
  expect(overviewHref).toMatch(/^\/biz\/[^/]+$/);
  const workspaceHref = overviewHref!;
  await page.goto(`${workspaceHref}/settings`);
  await page.getByRole("button", { name: /Muat data demo bisnis|Load business demo data/ }).click();
  await expect(page.getByRole("status")).toHaveText(/Data demo dimuat\.|Demo data loaded\./);
  await page.evaluate(() => { document.cookie = "flowt-locale=id; path=/"; });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.goto("/biz/biz-studio-lentera");
  await expect(page.getByRole("heading", { name: "Studio Lentera" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Arus kas" })).toBeVisible();
  await expect(page.getByText(/-?Rp0\b/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "7 hari" })).toBeVisible();
  await expect(page.getByRole("button", { name: "30 hari" })).toHaveAttribute("aria-pressed", "true");
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual([]);
  await page.screenshot({ path: resolve(homeEvidence, "running-id-390.png"), fullPage: true, animations: "disabled" });
  for (const viewport of [{ width: 360, height: 740 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/biz/biz-studio-lentera");
    const dimensions = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
    await page.screenshot({ path: resolve(homeEvidence, `running-id-${viewport.width}.png`), fullPage: true, animations: "disabled" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    const raw = localStorage.getItem("flowt:biz:v1");
    if (!raw) return;
    const data = JSON.parse(raw);
    const invoices = data.invoicesByWorkspace["biz-studio-lentera"] ?? [];
    const source = invoices[1] ?? invoices[0];
    if (source) data.invoicesByWorkspace["biz-studio-lentera"] = Array.from({ length: 60 }, (_, index) => ({ ...source, id: `dense-${index}`, dueDate: "2026-11-01", totalMinor: 500_000 + index, paidMinor: 0, contactName: `Pelanggan dengan nama yang sangat panjang ${String(index).padStart(2, "0")}` }));
    localStorage.setItem("flowt:biz:v1", JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Arus kas" })).toBeVisible();
  await expect(page.getByText(/Pelanggan dengan nama yang sangat panjang/).first()).toBeVisible();
  await page.screenshot({ path: resolve(homeEvidence, "dense-id-390.png"), fullPage: true, animations: "disabled" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
