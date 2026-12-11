import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const routes = ["/home", "/transactions", "/expenses", "/budget", "/accounts"];

test("UX-4 captures first-run empty states in both locales", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date("2026-12-11T12:00:00+07:00") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/settings");
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  const dialog = page.getByRole("alertdialog");
  await dialog.getByRole("button", { name: "Kosongkan data" }).click();
  await expect(page.getByRole("status")).toContainText("dikosongkan");

  for (const locale of ["id", "en"] as const) {
    await page.goto("/settings");
    await page.getByRole("button", { name: locale === "en" ? "English" : "Bahasa Indonesia", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const path = resolve(`docs/design/ux4/first-run/${locale}/${route.slice(1)}.png`);
      await mkdir(resolve(path, ".."), { recursive: true });
      await page.screenshot({ path, fullPage: true, animations: "disabled" });
    }
  }
});
