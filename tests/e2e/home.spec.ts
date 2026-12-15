import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const screenshots = resolve("docs/design/screens/phase-05");

async function save(page: Page, name: string) {
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({
    path: resolve(screenshots, name),
    animations: "disabled",
  });
}

async function loginDemo(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Lewati" }).click();
  await page.getByRole("button", { name: "Coba akun demo" }).click();
  await expect(page).toHaveURL(/\/home$/);
}

async function expectNoHorizontalOverflow(page: Page, width: number) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content, `Home overflow pada ${width}px`).toBeLessThanOrEqual(
    dimensions.viewport,
  );
}

async function expectMonthlySummaryRows(page: Page, width: number) {
  const incomeLabel = page.getByTestId("home-income-label");
  const incomeValue = page.getByTestId("home-income-value");
  const expenseValue = page.getByTestId("home-expense-value");
  await expect(incomeLabel).toBeVisible();
  await expect(incomeValue).toBeVisible();
  await expect(expenseValue).toBeVisible();
  const [label, income, expense] = await Promise.all([incomeLabel.boundingBox(), incomeValue.boundingBox(), expenseValue.boundingBox()]);
  expect(label).not.toBeNull();
  expect(income).not.toBeNull();
  expect(expense).not.toBeNull();
  if (!label || !income || !expense) return;
  expect(income.y, `Nilai pemasukan harus di bawah label pada ${width}px`).toBeGreaterThan(label.y);
  expect(Math.abs(income.y - expense.y), `Nilai harus sejajar pada ${width}px`).toBeLessThanOrEqual(1);
}

test("login demo menampilkan Home dan navigasi sesuai lebar layar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await expect(page.getByRole("heading", { name: /Halo, Dita/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Total saldo" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();
  for (const [width, height] of [[320, 568], [360, 740], [390, 844], [430, 932]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/home");
    await expectMonthlySummaryRows(page, width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home");
  const latestMerchant = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}");
    return data.transactions
      .toSorted((a: { date: string; createdAt: string }, b: { date: string; createdAt: string }) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      )[0]?.merchant;
  });
  await expect(page.getByText(latestMerchant).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Lihat semua" }).last(),
  ).toHaveAttribute("href", "/transactions");
  await expect(page.getByRole("link", { name: "Tambah" })).toHaveAttribute("href", "/add");
  const accounts = page.getByRole("region", { name: "Akun" });
  await expect(accounts.getByRole("link", { name: /Tabungan utama/ })).toBeVisible();
  await save(page, "home-filled.png");
  await accounts.getByRole("link", { name: "Lihat semua" }).click();
  await expect(page.getByRole("heading", { name: "Akun" })).toBeVisible();
  await expect(page.locator('a[href="/accounts/acc-bca"]')).toBeVisible();
  await page.goto("/home");
  await page.getByRole("button", { name: "Sembunyikan saldo" }).click();
  await expect(page.getByRole("button", { name: "Tampilkan saldo" })).toBeVisible();
  await page.getByRole("button", { name: "Tampilkan saldo" }).click();
  await expect(page.getByRole("button", { name: "Sembunyikan saldo" })).toBeVisible();

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expectNoHorizontalOverflow(page, width);
    const navigation = page.getByRole("navigation", { name: "Navigasi utama" });
    await expect(navigation).toBeVisible();
    if (width < 1024) {
      await expect(page.getByRole("link", { name: "Tambah" })).toBeVisible();
    } else {
      await expect(page.getByRole("link", { name: "Tambah transaksi" })).toBeVisible();
    }
  }

  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations.filter(({ impact }) => ["serious", "critical"].includes(impact ?? ""))).toEqual([]);
});

test("Home bisa dikosongkan lalu diisi kembali dengan data demo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Kosongkan data" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Kosongkan data" }).click();
  await expect(page.getByRole("status")).toHaveText("Data demo dikosongkan.");
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: "Belum ada data keuangan" })).toBeVisible();
  await save(page, "home-empty.png");
  await page.getByRole("button", { name: "Muat data demo" }).click();
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Halo, Dita" })).toBeVisible();
});

test("Home Pribadi demo Ninutt menampilkan satu rekening bersaldo Rp10 juta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as {
      profile: { name: string };
      accounts: Array<{ id: string; name: string; openingBalanceMinor: number }>;
      transactions: Array<{ accountId: string; type: string; amountMinor: number; fromAccountId?: string; toAccountId?: string }>;
      bills: Array<{ accountId: string }>;
    };
    const account = data.accounts.find(({ id }) => id === "acc-bca");
    if (!account) throw new Error("Demo BCA account missing");
    const transactions = data.transactions.filter((item) => item.type !== "transfer" && item.accountId === account.id);
    const netTransactions = transactions.reduce((total, item) => total + (item.type === "income" ? item.amountMinor : -item.amountMinor), 0);
    account.name = "Tabungan utama";
    account.openingBalanceMinor = 10_000_000 - netTransactions;
    data.accounts = [account];
    data.transactions = transactions;
    data.profile.name = "Ninutt";
    data.bills = data.bills.filter(({ accountId }) => accountId === account.id);
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
    const auth = JSON.parse(localStorage.getItem("flowt:auth:v1") ?? "{}") as { profile?: { name: string }; session?: { user?: { name: string } } };
    if (auth.profile) auth.profile.name = "Ninutt";
    if (auth.session?.user) auth.session.user.name = "Ninutt";
    localStorage.setItem("flowt:auth:v1", JSON.stringify(auth));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: /Halo, Ninutt/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Akun" }).getByRole("link", { name: /Tabungan utama/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Total saldo" })).toContainText("Rp10.000.000");
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();
  const fullHeight = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await page.setViewportSize({ width: 390, height: fullHeight });
  await page.screenshot({ path: resolve("docs/design/screens/phase-05/home-ninutt-demo-390.png"), fullPage: true, animations: "disabled" });
});

test("Flowt AI Pribadi menjawab dengan ringkasan data Ninutt", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as {
      profile: { name: string };
      accounts: Array<{ id: string; openingBalanceMinor: number }>;
      transactions: Array<{ accountId: string; type: string; amountMinor: number }>;
      bills: Array<{ accountId: string }>;
    };
    const account = data.accounts.find(({ id }) => id === "acc-bca");
    if (!account) throw new Error("Demo BCA account missing");
    const transactions = data.transactions.filter((item) => item.type !== "transfer" && item.accountId === "acc-bca");
    const net = transactions.reduce((sum, item) => sum + (item.type === "income" ? item.amountMinor : -item.amountMinor), 0);
    account.openingBalanceMinor = 10_000_000 - net;
    data.accounts = [account];
    data.transactions = transactions;
    data.bills = data.bills.filter(({ accountId }) => accountId === "acc-bca");
    data.profile.name = "Ninutt";
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
    const auth = JSON.parse(localStorage.getItem("flowt:auth:v1") ?? "{}") as { profile?: { name: string }; session?: { user?: { name: string } } };
    if (auth.profile) auth.profile.name = "Ninutt";
    if (auth.session?.user) auth.session.user.name = "Ninutt";
    localStorage.setItem("flowt:auth:v1", JSON.stringify(auth));
  });
  await page.goto("/assistant");
  await page.getByLabel("Pesan untuk Flowt AI").fill("Bisa bantu cek pengeluaran bulan ini?");
  await page.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(page.getByRole("heading", { name: "Ringkasan periode" })).toBeVisible();
  await expect(page.getByRole("log")).toContainText("Arus kas bersih");
  await page.screenshot({ path: resolve("docs/design/screens/phase-11/assistant-ninutt-demo-390.png"), animations: "disabled" });
});

test("Flowt AI model picker capture starts without a conversation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.evaluate(() => {
    const auth = JSON.parse(localStorage.getItem("flowt:auth:v1") ?? "{}") as { profile?: { name: string }; session?: { user?: { name: string } } };
    if (auth.profile) auth.profile.name = "Ninutt";
    if (auth.session?.user) auth.session.user.name = "Ninutt";
    localStorage.setItem("flowt:auth:v1", JSON.stringify(auth));
    const data = JSON.parse(localStorage.getItem("flowt:data:v2") ?? "{}") as { profile?: { name: string } };
    if (data.profile) data.profile.name = "Ninutt";
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
  });
  await page.goto("/assistant");
  await expect(page.locator(".assistant-welcome")).toBeVisible();
  await expect(page.getByRole("log")).toContainText("Halo, Ninutt");
  await page.locator(".assistant-model-trigger").click();
  await expect(page.getByRole("listbox", { name: "Pilihan model Flowt" })).toBeVisible();
  await page.screenshot({ path: resolve("docs/design/screens/phase-11/assistant-ninutt-model-picker-390.png"), animations: "disabled" });
});

test("Home menampilkan loading, error, dan respons tombol coba lagi", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/dev/home-preview?state=loading");
  await expect(page.getByRole("status", { name: "Memuat ringkasan keuangan" })).toBeVisible();
  await save(page, "home-loading.png");

  await page.goto("/dev/home-preview?state=error");
  await expect(page.getByRole("alert").filter({ hasText: "Ringkasan belum bisa dimuat" })).toBeVisible();
  await save(page, "home-error.png");
  await page.getByRole("button", { name: "Coba lagi" }).click();
  await expect(page.getByRole("heading", { name: "Transaksi terbaru" })).toBeVisible();

  await page.goto("/dev/home-preview?state=empty");
  await expect(page.getByRole("heading", { name: "Belum ada data keuangan" })).toBeVisible();
  await expectNoHorizontalOverflow(page, 390);
});
