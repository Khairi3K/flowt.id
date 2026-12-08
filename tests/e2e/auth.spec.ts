import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const screenshots = resolve("docs/design/screens/phase-04");

async function save(page: Page, name: string) {
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: resolve(screenshots, name), fullPage: true, animations: "disabled" });
}

async function expectAccessible(page: Page) {
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  const serious = axe.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
  expect(serious.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("onboarding punya empat langkah responsif dan menutup ke halaman masuk", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  const titles = ["Catat, tanpa ribet.", "Setiap akun, saldo terpisah.", "Budget yang mudah diikuti.", "Kenalan dengan Flowt AI."];
  for (let index = 0; index < titles.length; index += 1) {
    await expect(page.getByRole("heading", { level: 1, name: titles[index] })).toBeVisible();
    await save(page, `onboarding-${index + 1}.png`);
    if (index < titles.length - 1) await page.getByRole("button", { name: "Lanjut" }).click();
  }
  await expect(page.getByRole("button", { name: "Daftar" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Masuk" })).toBeVisible();
  await expectAccessible(page);

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content, `onboarding overflow pada ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await expectAccessible(page);
  await save(page, "masuk.png");
  expect(errors).toEqual([]);
});

test("skip, demo login, route guard, sesi, dan logout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content, `login overflow pada ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home");
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navigasi utama" })).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/home$/);
  await page.goto("/daftar");
  await expect(page).toHaveURL(/\/home$/);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await expect(page.getByRole("button", { name: "Coba akun demo" })).toBeVisible();
});

test("daftar membuat sesi, menyimpan profil tanpa kata sandi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("link", { name: "Buat akun" }).click();
  await expect(page).toHaveURL(/\/daftar$/);
  await expectAccessible(page);
  await save(page, "daftar.png");

  const password = "aman-e2e-2026";
  await page.getByLabel("Nama lengkap").fill("Dita Prameswari");
  await page.getByLabel("Email").fill("dita.e2e@flowt.id");
  await page.getByLabel("Kata sandi", { exact: true }).fill(password);
  await page.getByLabel("Ulangi kata sandi").fill(password);
  await page.getByRole("button", { name: "Buat akun" }).click();
  await expect(page).toHaveURL(/\/home$/);
  const stored = await page.evaluate(() => localStorage.getItem("flowt:auth:v1") ?? "");
  expect(stored).toContain("dita.e2e@flowt.id");
  expect(stored).not.toContain(password);
});

test("login menampilkan error umum dan memperlihatkan kata sandi bila diminta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByLabel("Email").fill("dita@flowt.id");
  const password = page.getByRole("textbox", { name: "Kata sandi" });
  await password.fill("salah");
  await page.getByRole("button", { name: "Tampilkan kata sandi" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Email atau kata sandi salah." })).toHaveText("Email atau kata sandi salah.");
  await expectAccessible(page);
  await save(page, "masuk-error.png");
});

test("lupa kata sandi hanya menampilkan status simulasi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("link", { name: "Lupa kata sandi?" }).click();
  await expect(page).toHaveURL(/\/lupa-password$/);
  await page.getByLabel("Email").fill("dita@flowt.id");
  await page.getByRole("button", { name: "Kirim tautan" }).click();
  await expect(page.getByRole("status")).toContainText("Tautan dikirim");
  await expect(page.getByRole("status")).toContainText("Email pemulihan tidak benar-benar dikirim.");
  await expectAccessible(page);
  await save(page, "lupa-password.png");
});
