import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const evidence = resolve("docs/design/copilot/screens");

async function loginAndCreateBusiness(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await page.goto("/biz/new");
  await page.getByLabel("Nama usaha").fill("Studio Lentera QA");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Freelancer").check();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByLabel("Saldo awal kas").fill("1.000.000");
  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.getByRole("button", { name: "Buat ruang kerja" }).click();
  await expect(page).toHaveURL(/\/biz\/biz-/);
  return new URL(page.url()).pathname.split("/")[2] ?? "";
}

test("BIZ-4 Copilot connection, explicit write approval, undo, and workbook preview", async ({ page }) => {
  test.setTimeout(90000);
  await mkdir(evidence, { recursive: true });
  const workspaceId = await loginAndCreateBusiness(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const externalRequests: string[] = [];
  page.on("request", (request) => { if (!request.url().startsWith("http://localhost:3010")) externalRequests.push(request.url()); });
  await page.goto(`/biz/${workspaceId}/ai`);
  await expect(page.locator('[data-copilot-mode="mock"][data-workbook-mode="mock"]')).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/\b(demo|sample|mock|tiruan|contoh)\b/i);
  await page.screenshot({ path: resolve(evidence, "copilot-id-390.png"), fullPage: true });
  await page.getByRole("button", { name: /1 Sumber/ }).click();
  await expect(page.getByRole("dialog", { name: "Sumber" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Sumber" }).getByText("Buku Studio Lentera QA")).toBeVisible();
  await page.keyboard.press("Escape");
  await new AxeBuilder({ page }).analyze().then((result) => expect(result.violations.filter((item) => ["critical", "serious"].includes(item.impact ?? "")).map((item) => item.id)).toEqual([]));

  await page.getByRole("button", { name: "Sambungkan lembar kerja" }).first().click();
  await page.screenshot({ path: resolve(evidence, "connect-01-source-id-390.png") });
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.screenshot({ path: resolve(evidence, "connect-02-file-id-390.png") });
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.screenshot({ path: resolve(evidence, "connect-03-tabs-id-390.png") });
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.screenshot({ path: resolve(evidence, "connect-04-permission-id-390.png") });
  const permissionAudit = await new AxeBuilder({ page }).analyze();
  expect(permissionAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.getByRole("button", { name: "Sambungkan lembar kerja", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Anggaran 2026 tersambung" })).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "connect-success-id-390.png") });
  await page.getByRole("button", { name: "Selesai" }).click();

  await page.getByRole("button", { name: "Isi realisasi anggaran dari jurnal" }).click();
  await expect(page.getByRole("button", { name: /Terapkan \d+ sel kosong/ })).toBeEnabled();
  await page.screenshot({ path: resolve(evidence, "diff-draft-id-390.png") });
  await page.getByRole("button", { name: /Terapkan \d+ sel kosong/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "write-approval-id-390.png") });
  await page.getByRole("button", { name: "Baca dan tulis dengan persetujuan" }).click();
  await expect(page.getByText(/sel diisi di Anggaran 2026/)).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "diff-applied-id-390.png") });
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect(page.getByText("Perubahan diurungkan")).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "diff-undone-id-390.png") });
  await page.getByRole("button", { name: "Isi realisasi dengan sel terisi" }).click();
  await expect(page.getByText("3 sel diisi")).toBeVisible();
  const overwriteSwitch = page.getByRole("checkbox", { name: /Timpa 3 sel terisi/ });
  await expect(overwriteSwitch).not.toBeChecked();
  await page.screenshot({ path: resolve(evidence, "diff-overwrite-safe-id-390.png") });
  await overwriteSwitch.check();
  await expect(overwriteSwitch).toBeChecked();
  await page.screenshot({ path: resolve(evidence, "diff-overwrite-enabled-id-390.png") });
  await page.getByRole("button", { name: "Cocokkan penjualan dengan target" }).click();
  await page.screenshot({ path: resolve(evidence, "table-answer-id-390.png") });
  await page.getByRole("button", { name: "Perubahan bertabrakan" }).click();
  await page.screenshot({ path: resolve(evidence, "attention-conflict-id-390.png") });
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.goto(`/biz/${workspaceId}/workbooks`);
  await expect(page.locator('[data-workbook-mode="mock"]')).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "workbook-center-id-390.png"), fullPage: true });
  const centerAudit = await new AxeBuilder({ page }).analyze();
  expect(centerAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.getByRole("link", { name: "Buka detail" }).first().click();
  await expect(page.getByRole("heading", { name: "Anggaran 2026" })).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "workbook-detail-id-390.png"), fullPage: true });
  await page.getByRole("button", { name: "Pratinjau lembar kerja" }).click();
  await page.screenshot({ path: resolve(evidence, "sheet-preview-id-390.png") });
  await expect(page.getByRole("grid")).toBeVisible();
  await expect(page.getByRole("gridcell", { name: /Akun/ }).first()).toBeVisible();
  const gridAudit = await new AxeBuilder({ page }).analyze();
  expect(gridAudit.violations.filter(({ impact }) => impact === "critical" || impact === "serious")).toEqual([]);
  await page.getByRole("gridcell").nth(1).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("gridcell").nth(2)).toBeFocused();
});

test("BIZ-4 English workbook labels and development gallery are available", async ({ page }) => {
  const workspaceId = await loginAndCreateBusiness(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.goto(`/biz/${workspaceId}/workbooks`);
  await expect(page.getByRole("heading", { name: "Workbook center" })).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "workbook-center-en-390.png"), fullPage: true });
  await page.goto("/dev/copilot-states");
  await expect(page.locator('[data-copilot-mode="mock"]')).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "states-gallery-en.png"), fullPage: true });
});


test("BIZ-4 account data can be linked through a preview and mapping step", async ({ page }) => {
  const workspaceId = await loginAndCreateBusiness(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/biz/${workspaceId}/ai`);
  await page.getByRole("button", { name: "Sambungkan lembar kerja" }).first().click();
  for (let index = 0; index < 3; index += 1) await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.getByRole("button", { name: "Sambungkan lembar kerja", exact: true }).click();
  await page.getByRole("button", { name: "Selesai" }).click();
  await page.goto(`/biz/${workspaceId}/settings`);
  await page.getByRole("group", { name: "Mode tampilan" }).getByRole("button", { name: "Akuntansi" }).click();
  await page.getByRole("button", { name: "Simpan mode" }).click();
  await page.goto(`/biz/${workspaceId}/accounting/coa`);
  await page.getByRole("button", { name: "Tautkan" }).first().click();
  await expect(page.getByRole("dialog", { name: "Tautkan ke lembar kerja" })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.getByLabel("Pilih tab").selectOption("actuals");
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await page.getByRole("textbox", { name: "Sel awal atau rentang" }).fill("C2:C7");
  await page.screenshot({ path: resolve(evidence, "link-preview-id-390.png") });
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pemetaan akun" }).first()).toBeVisible();
  await page.screenshot({ path: resolve(evidence, "link-mapping-id-390.png") });
  await page.getByRole("button", { name: "Tautkan", exact: true }).click();
  await expect(page.getByRole("link", { name: /Anggaran 2026/ }).first()).toBeVisible();
});


