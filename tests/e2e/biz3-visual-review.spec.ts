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

async function createBusiness(page: Page) {
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Studio Review BIZ-3");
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
  await page.goto(`/biz/${id}/settings`);
  await page.getByRole("button", { name: "Isi data awal" }).click();
  await expect(page.getByRole("status")).toHaveText("Data awal dimuat.");
  return "/biz/biz-studio-lentera";
}

test("BIZ-3 Home visual review, balance controls, and business keypad", async ({ page }) => {
  test.setTimeout(60_000);
  await mkdir(resolve(captures, "round-3"), { recursive: true });
  await loginDemo(page);
  const href = await createBusiness(page);
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport);
    await page.goto(href);
    await expect(page.getByRole("heading", { name: "Studio Lentera" })).toBeVisible();
    await expect(page.locator("[data-headline='business-cash-balance']")).toBeVisible();
    await expect(page.locator("[data-star='business-cash-balance']")).toHaveCSS("font-size", "48px");
    await expect(page.locator('[data-star="business-cash-balance"]')).toHaveCount(1);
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
      await page.getByRole("button", { name: "7 hari" }).click();
      await expect(page.getByRole("button", { name: "7 hari" })).toHaveAttribute("aria-pressed", "true");
      await page.evaluate(() => window.scrollTo(0, 360));
      await expect(page.locator(".biz-home-page")).toHaveClass(/is-compact/);
      await expect.poll(() => page.locator(".biz-home-bar").evaluate((element) => element.getBoundingClientRect().top)).toBe(0);
      await expect.poll(() => page.locator(".biz-home-bar").evaluate((element) => element.getBoundingClientRect().height)).toBe(64);
      await expect(page.locator(".biz-home-bar__balance")).toBeVisible();
      await expect(page.locator(".biz-home-tools")).toBeHidden();
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }
  await page.goto("/biz/biz-studio-lentera/sales/quick");
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Nominal" })).toHaveValue("12");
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
  for (const route of ["sales", "purchases", "sales/quick", "reports", "cash", "more", "ai", "workbooks"]) {
    await page.goto(`/biz/biz-studio-lentera/${route}`);
    await expect(page.locator(".business-shell[data-app='business']")).toBeVisible();
    const audit = await new AxeBuilder({ page }).analyze();
    expect(audit.violations.filter(({ impact }) => impact === "critical" || impact === "serious"), route).toEqual([]);
    await page.screenshot({ path: resolve(capturesForRoutes, `${route.replaceAll("/", "-")}-390.png`), fullPage: true, animations: "disabled" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/biz/biz-studio-lentera");
  const duration = await page.locator(".biz-home-hero").evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration));
  expect(duration).toBeLessThanOrEqual(0.01);
});
