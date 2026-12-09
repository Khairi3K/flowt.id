import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    __flowtLongTasks?: number[];
  }
}

async function loginDemo(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await expect(page).toHaveURL(/\/masuk$/);
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

test("catat long task Home dengan throttling CPU 4x", async ({ browser }) => {
  test.setTimeout(90_000);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-09T05:00:00.000Z"));
  await loginDemo(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    window.__flowtLongTasks = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__flowtLongTasks?.push(entry.duration);
      }).observe({ type: "longtask", buffered: true });
    } catch {
      // Older Chromium builds may not expose Long Tasks; the report records an empty list.
    }
  });
  await page.goto("/home");
  await page.getByRole("heading", { name: /Halo,/ }).waitFor();
  await page.waitForTimeout(1_000);
  const tasks = await page.evaluate(() => window.__flowtLongTasks ?? []);
  await mkdir(resolve("docs/design/audit"), { recursive: true });
  await writeFile(resolve("docs/design/audit/performance-4x.json"), JSON.stringify({
    route: "/home",
    viewport: "390x844",
    cpuThrottle: "4x",
    generatedAt: "2026-12-09T05:00:00.000Z",
    longTasksMs: tasks.map((duration) => Math.round(duration * 10) / 10),
    over200ms: tasks.filter((duration) => duration > 200).length,
    maximumMs: tasks.length ? Math.round(Math.max(...tasks) * 10) / 10 : 0,
  }, null, 2));
  await context.close();
  console.log(`Home 4x CPU: ${tasks.length} long task, ${tasks.filter((duration) => duration > 200).length} lebih dari 200ms`);
});
