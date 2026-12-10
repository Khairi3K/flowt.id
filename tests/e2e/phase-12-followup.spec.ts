import { expect, test } from "@playwright/test";

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await page.waitForURL(/\/home$/);
}

test("Fase 12: Premium upgrade/downgrade mempertahankan data", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/premium");
  await page.getByRole("button", { name: "Aktifkan Premium" }).click();
  await expect(page.getByRole("heading", { name: "Premium aktif" })).toBeVisible();
  await page.getByRole("button", { name: "Kembali ke Gratis" }).click();
  await page.getByRole("button", { name: "Gunakan Gratis" }).click();
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}"));
  expect(data.profile.plan).toBe("free");
  expect(data.accounts.length).toBeGreaterThan(0);
  expect(data.goals.length).toBeGreaterThan(0);
  await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    while (stored.goals.length < 3) stored.goals.push({ ...stored.goals[0], id: `gate-${stored.goals.length}` });
    localStorage.setItem("flowt:data:v2", JSON.stringify(stored));
  });
  await page.goto("/targets");
  await page.reload();
  await page.getByRole("button", { name: "Tambah target" }).click();
  await expect(page).toHaveURL(/\/premium\?from=targets/);
});

test("Fase 12: Shared View hanya merender akun terpilih dan dapat dicabut", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/shared");
  const accounts = await page.evaluate(() => JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}").accounts);
  const first = accounts[0].name;
  const hidden = accounts[1].name;
  await page.getByLabel(first).check();
  await page.getByRole("button", { name: "Buat tautan" }).click();
  const preview = page.getByRole("link", { name: "Pratinjau penerima" });
  const previewHref = await preview.getAttribute("href");
  await preview.click();
  await expect(page.getByRole("heading", { name: "Ringkasan bersama" })).toBeVisible();
  await expect(page.getByText(first)).toBeVisible();
  await expect(page.getByText(hidden, { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Tambah|Ubah|Hapus|Cabut/ })).toHaveCount(0);
  await page.goBack();
  await page.getByRole("button", { name: "Cabut" }).last().click();
  await page.goto(previewHref!);
  await expect(page.getByRole("heading", { name: "Tautan tidak tersedia" })).toBeVisible();
});

test("Fase 12: Rekap berganti pekan dan pencarian bantuan bekerja", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/recap");
  const initial = await page.getByText(/Pekan /).first().textContent();
  await page.getByRole("button", { name: "Pekan sebelumnya" }).click();
  await expect(page.getByText(/Pekan /).first()).not.toHaveText(initial ?? "");
  await page.goto("/help");
  await page.getByRole("textbox", { name: "Cari bantuan" }).fill("transfer");
  await expect(page.getByText("Bagaimana saldo dihitung?")).toBeVisible();
});

test("Fase 12: preferensi Settings disimpan melalui repository", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "USD", exact: true }).click();
  await expect(page.getByRole("button", { name: "USD", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("checkbox", { name: "Pengingat tagihan" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("flowt:user-settings:v1") ?? "{}").billReminders)).toBe(false);
  await page.reload();
  await expect(page.getByRole("button", { name: "USD", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("checkbox", { name: "Pengingat tagihan" })).not.toBeChecked();
});

test("Fase 12: mengosongkan dan memuat ulang data demo tanpa merusak layar utama", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  await page.getByRole("button", { name: "Kosongkan data" }).last().click();
  for (const [route, heading] of [["/home", /Halo/], ["/accounts", /Akun/], ["/transactions", /Transaksi/], ["/expenses", /Pengeluaran/], ["/budget", /Budget/], ["/reports", /Laporan/], ["/bills", /Tagihan/], ["/targets", /Target/]] as const) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
  await page.goto("/settings");
  await page.getByRole("button", { name: "Muat data demo" }).click();
  for (const [route, heading] of [["/home", /Transaksi terbaru/], ["/accounts", /Akun/], ["/transactions", /Transaksi/], ["/expenses", /Pengeluaran/], ["/budget", /Budget/], ["/reports", /Laporan/], ["/bills", /Tagihan/], ["/targets", /Target/]] as const) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
});
