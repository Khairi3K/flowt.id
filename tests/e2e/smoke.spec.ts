import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

test("onboarding demo entry and mobile shell", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/onboarding/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/masuk/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/home/);
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Navigasi utama" }),
  ).toBeVisible();
  await mkdir(resolve("docs/design/screens/phase-02"), { recursive: true });
  await page.screenshot({
    path: "docs/design/screens/phase-02/home-390x844.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Tambah" }).click();
  await expect(page).toHaveURL(/add/);
  await expect(page.getByRole("tablist", { name: "Jenis tambah transaksi" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("desktop navigation and phase routes", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page).toHaveURL(/onboarding/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/masuk/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/home/);
  for (const route of [
    "/welcome",
    "/login",
    "/home",
    "/expenses",
    "/budget",
    "/transactions",
    "/transactions/demo",
    "/accounts",
    "/accounts/demo",
    "/accounts/new",
    "/add",
    "/reports",
    "/bills",
    "/targets",
    "/assistant",
    "/recap",
    "/premium",
    "/settings",
    "/help",
  ]) {
    await page.goto(route);
    if (route === "/add") await expect(page.getByRole("tablist", { name: "Jenis tambah transaksi" })).toBeVisible();
    else await expect(page.locator("h1").first()).toBeVisible();
    if (route === "/home") {
      await expect(
        page.getByRole("navigation", { name: "Navigasi utama" }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
      await mkdir(resolve("docs/design/screens/phase-02"), { recursive: true });
      await page.screenshot({
        path: "docs/design/screens/phase-02/home-1280x800.png",
        fullPage: true,
      });
    }
  }
  expect(errors).toEqual([]);
});
