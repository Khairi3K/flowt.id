import { expect, test } from "@playwright/test";

test("PWA produksi memuat manifest tanpa menyimpan respons API atau halaman privat", async ({ page, context }) => {
  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest).toMatchObject({ name: expect.stringContaining("Flowt"), short_name: "Flowt", lang: "id", display: "standalone", start_url: "/", scope: "/", orientation: "portrait" });
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === "192x192")).toBeTruthy();
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === "512x512")).toBeTruthy();
  for (const icon of manifest.icons) expect((await page.request.get(icon.src)).ok()).toBeTruthy();

  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.waitForURL(/\/masuk$/);
  await page.getByRole("link", { name: "Buat akun" }).click();
  const unique = `${Date.now()}@example.test`;
  await page.getByLabel("Nama lengkap").fill("Pengguna Uji PWA");
  await page.getByLabel("Email").fill(unique);
  await page.getByLabel("Kata sandi").first().fill("flowt-test-secret-123");
  await page.getByLabel("Ulangi kata sandi").fill("flowt-test-secret-123");
  await page.getByRole("button", { name: "Buat akun" }).click();
  await page.waitForURL(/\/home$/);
  await expect(page.getByRole("heading", { name: /Halo/ })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const apiResponse = await page.request.get("/api/data");
  expect(apiResponse.headers()["cache-control"]).toContain("no-store");
  const cachedUrls = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (key) => (await (await caches.open(key)).keys()).map((request) => request.url)))).flat());
  expect(cachedUrls.some((url) => url.includes("/api/") || url.endsWith("/home"))).toBe(false);

  await context.setOffline(true);
  await page.goto("/phase13-offline-check");
  await expect(page.getByRole("heading", { name: "Kamu sedang offline" })).toBeVisible();
});
