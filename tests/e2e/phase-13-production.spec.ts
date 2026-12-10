import { expect, test } from "@playwright/test";

test("PWA produksi memuat manifest, mendaftarkan service worker, dan membuka layar lokal saat offline", async ({ page, context }) => {
  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest).toMatchObject({ name: expect.stringContaining("Flowt"), short_name: "Flowt", lang: "id", display: "standalone", start_url: "/", scope: "/", orientation: "portrait" });
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === "192x192")).toBeTruthy();
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === "512x512")).toBeTruthy();
  for (const icon of manifest.icons) expect((await page.request.get(icon.src)).ok()).toBeTruthy();

  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.waitForURL(/\/home$/);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await expect(page.getByRole("heading", { name: /Halo/ })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Halo/ })).toBeVisible();
  await page.goto("/phase13-offline-check");
  await expect(page.getByRole("heading", { name: "Kamu sedang offline" })).toBeVisible();
});
