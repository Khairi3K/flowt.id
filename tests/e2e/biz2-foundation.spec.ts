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
