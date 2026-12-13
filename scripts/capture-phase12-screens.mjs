import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("docs/design/screens/phase-12");
const routes = [["recap", "/recap"], ["premium", "/premium"], ["settings", "/settings"], ["help", "/help"]];
const browser = await chromium.launch({ headless: true });
for (const width of [390, 360, 768]) {
  const height = width === 768 ? 1024 : 844;
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto("http://localhost:3000");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.waitForURL(/\/home$/);
  const dir = resolve(root, String(width));
  await mkdir(dir, { recursive: true });
  for (const [name, route] of routes) {
    await page.goto(`http://localhost:3000${route}`);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: resolve(dir, `${name}.png`), fullPage: true, animations: "disabled" });
  }
  await page.goto("http://localhost:3000/shared");
  await page.getByRole("heading", { name: "Pilih yang dibagikan" }).waitFor();
  const firstName = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}").accounts?.[0]?.name);
  await page.getByLabel(firstName).check();
  await page.getByRole("button", { name: "Buat tautan" }).click();
  await page.screenshot({ path: resolve(dir, "shared.png"), fullPage: true, animations: "disabled" });
  await page.getByRole("link", { name: "Pratinjau penerima" }).click();
  await page.screenshot({ path: resolve(dir, "shared-preview.png"), fullPage: true, animations: "disabled" });
  await page.close();
}
await browser.close();
console.log(`Screenshot Fase 12 tersimpan di ${root}`);
