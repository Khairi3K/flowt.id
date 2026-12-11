import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

test("UX-4 assistant model glyphs follow model levels and composer stays within its frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.goto("/assistant");
  const trigger = page.locator(".assistant-model-trigger");
  await expect(trigger.locator("svg.assistant-model-glyph path")).toHaveCount(1);
  await trigger.click();
  for (const [model, count] of [["Flowt 4.5", 1], ["Flowt 5.0", 2], ["Flowt 5.1", 3]] as const) {
    const option = page.getByRole("option", { name: new RegExp(model) });
    await expect(option.locator("svg.assistant-model-glyph path")).toHaveCount(count);
  }
  await page.getByRole("button", { name: "Tutup dialog" }).click();
  const box = await page.locator(".assistant-composer__grid").boundingBox();
  const send = await page.locator(".assistant-composer__send").boundingBox();
  expect(box && send).toBeTruthy();
  expect(send!.x).toBeGreaterThanOrEqual(box!.x);
  expect(send!.x + send!.width).toBeLessThanOrEqual(box!.x + box!.width);
  await mkdir(resolve("docs/design/ux4/evidence/390"), { recursive: true });
  await page.screenshot({ path: resolve("docs/design/ux4/evidence/390/assistant-empty.png"), animations: "disabled" });
});
