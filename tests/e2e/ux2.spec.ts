import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { AppData } from "../../src/domain/types";

const out = resolve("docs/design/ux2/prototypes");
async function enterDemo(page: import("@playwright/test").Page) {
  await page.clock.install({ time: new Date("2026-12-09T12:00:00+07:00") });
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
}
async function openChatMenu(page: import("@playwright/test").Page) {
  const menu = page.locator("details");
  if (!(await menu.evaluate((element) => (element as HTMLDetailsElement).open))) await menu.locator("summary").click();
}

test("tema prototipe tampil konsisten di Home dan Flowt AI pada HP dan desktop", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/dev/directions");
  await expect(page.getByRole("heading", { name: "Pilih arah visual" })).toBeVisible();
  const select = page.getByRole("combobox", { name: "Tema" });
  await mkdir(out, { recursive: true });
  for (const theme of ["bank-green", "cobalt", "graphite"]) {
    await select.selectOption(theme);
    for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      await page.setViewportSize(viewport);
      await expect(page.getByRole("heading", { name: "Flowt AI", level: 1 })).toBeVisible();
      const violations = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
      await page.screenshot({ path: resolve(out, `${theme}-${viewport.width}.png`), fullPage: true, animations: "disabled" });
    }
  }
});

test("capture layar utama dan state Flowt AI sesudah UX-2", async ({ page }) => {
  test.setTimeout(120_000);
  await enterDemo(page);
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as AppData);
  const after = resolve("docs/design/ux2/after");
  await mkdir(resolve(after, "chat"), { recursive: true });
  await mkdir(resolve(after, "screens"), { recursive: true });
  for (const [name, path] of [
    ["home", "/home"], ["transactions", "/transactions"], ["expenses", "/expenses"],
    ["budget", "/budget"], ["accounts", "/accounts"], ["reports", "/reports"],
    ["bills", "/bills"], ["targets", "/targets"], ["add", "/add?tab=manual"],
    ["upload", "/add?tab=upload"], ["transaction-detail", `/transactions/${data.transactions[0]!.id}`],
    ["account-detail", `/accounts/${data.accounts[0]!.id}`], ["bill-detail", `/bills/${data.bills[0]!.id}`],
  ] as const) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: resolve(after, "screens", `${name}-390.png`), animations: "disabled" });
    if (name === "home" || name === "transactions" || name === "expenses" || name === "budget") {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.screenshot({ path: resolve(after, "screens", `${name}-768.png`), animations: "disabled" });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.screenshot({ path: resolve(after, "screens", `${name}-1280.png`), animations: "disabled" });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/assistant");
  await page.screenshot({ path: resolve(after, "chat", "empty-390.png"), animations: "disabled" });
  await page.getByLabel("Pesan untuk Flowt AI").fill("Tolong bantu saya merapikan transaksi dan cek pengeluaran bulan ini.");
  await page.setViewportSize({ width: 390, height: 420 });
  await page.screenshot({ path: resolve(after, "chat", "keyboard-390x420.png"), animations: "disabled" });
  await page.getByLabel("Pesan untuk Flowt AI").clear();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Pesan untuk Flowt AI").fill("Halo Flowt");
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByRole("button", { name: "Hentikan balasan" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "streaming-390.png"), animations: "disabled" });
  await expect(page.getByText("Aku bisa bantu mencatat transaksi", { exact: false })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "message-390.png"), animations: "disabled" });
  await openChatMenu(page);
  await page.getByRole("button", { name: "Chat baru" }).click();
  await page.getByLabel("Pesan untuk Flowt AI").fill("beli kopi 25rb pakai gopay");
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByRole("heading", { name: "Draf transaksi" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "draft-390.png"), animations: "disabled" });
  await page.getByRole("button", { name: "Simpan transaksi", exact: true }).click();
  await expect(page.getByRole("link", { name: "Lihat transaksi" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "saved-390.png"), animations: "disabled" });
  await openChatMenu(page);
  await page.getByRole("button", { name: "Chat baru" }).click();
  await page.getByLabel("Pesan untuk Flowt AI").fill("__error__");
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByRole("button", { name: "Coba lagi" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "error-390.png"), animations: "disabled" });
  await openChatMenu(page);
  await page.getByRole("button", { name: "Chat baru" }).click();
  const longPrompt = "Saya ingin memeriksa catatan keuangan dengan rinci. ".repeat(24);
  await page.getByLabel("Pesan untuk Flowt AI").fill(longPrompt);
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByText(longPrompt, { exact: true })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "long-message-390.png"), animations: "disabled" });
  await openChatMenu(page);
  await page.getByRole("button", { name: "Chat baru" }).click();
  await page.getByLabel("Pesan untuk Flowt AI").fill("tampilkan transaksi bulan ini");
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByRole("heading", { name: "Transaksi terkait" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "data-390.png"), animations: "disabled" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: resolve(after, "chat", "desktop-1280.png"), animations: "disabled" });
  await page.evaluate((today) => localStorage.setItem("flowt:assistant-quota:v1", JSON.stringify({ date: today, count: 10 })), "2026-12-09");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole("link", { name: "Lihat Flowt Premium" })).toBeVisible();
  await page.screenshot({ path: resolve(after, "chat", "quota-390.png"), animations: "disabled" });
});
