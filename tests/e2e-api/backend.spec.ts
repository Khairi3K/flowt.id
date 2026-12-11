import { expect, test, type APIRequestContext, type Browser } from "@playwright/test";
import { randomUUID } from "node:crypto";
import type { Account, AppData, Bill, Transaction } from "@/domain/types";

type DataEnvelope = { data: AppData; revision: number };

async function register(request: APIRequestContext, email: string, name: string) {
  const password = "flowt-test-secret-123";
  const testIp = `192.0.2.${1 + Number.parseInt(randomUUID().slice(0, 2), 16) % 254}`;
  const response = await request.post("/api/auth/sign-up/email", { data: { name, email, password, confirmPassword: password }, headers: { "x-forwarded-for": testIp } });
  expect(response.ok(), `Signup failed (${response.status()}): ${await response.text()}`).toBeTruthy();
  return password;
}

async function readData(request: APIRequestContext): Promise<DataEnvelope> {
  const response = await request.get("/api/data");
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<DataEnvelope>;
}

async function saveData(request: APIRequestContext, state: DataEnvelope, data = state.data) {
  const response = await request.put("/api/data", { data: { data, revision: state.revision } });
  expect(response.ok()).toBeTruthy();
  return response.json() as Promise<DataEnvelope>;
}

function balance(account: Account, transactions: Transaction[]) {
  return transactions.reduce((total, transaction) => {
    if (transaction.type === "transfer") {
      return total + (transaction.fromAccountId === account.id ? -transaction.amountMinor : transaction.toAccountId === account.id ? transaction.amountMinor : 0);
    }
    return total + (transaction.accountId === account.id ? transaction.type === "income" ? transaction.amountMinor : -transaction.amountMinor : 0);
  }, account.openingBalanceMinor);
}

function nextDueDate(bill: Bill) {
  const date = new Date(`${bill.dueDate}T12:00:00.000Z`);
  if (bill.recurrence === "once") return bill.dueDate;
  if (bill.recurrence === "weekly") date.setUTCDate(date.getUTCDate() + 7);
  else if (bill.recurrence === "monthly") {
    const month = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 12));
    const day = Math.min(bill.anchorDay ?? date.getUTCDate(), new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0, 12)).getUTCDate());
    month.setUTCDate(day);
    return month.toISOString().slice(0, 10);
  } else {
    const year = date.getUTCFullYear() + 1;
    const month = bill.anchorMonth ?? date.getUTCMonth();
    const day = Math.min(bill.anchorDay ?? date.getUTCDate(), new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate());
    return new Date(Date.UTC(year, month, day, 12)).toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

async function apiUser(browser: Browser, email: string, name: string) {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:3002" });
  const request = context.request;
  await register(request, email, name);
  return { context, request };
}

test("API auth, persistence, finance mutations, plans, and user isolation", async ({ page, browser }) => {
  const anonymous = await page.request.get("/api/data");
  expect(anonymous.status()).toBe(401);

  const suffix = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const emailA = `ayu-${suffix}@example.test`;
  const passwordA = await register(page.request, emailA, "Ayu Uji");
  let state = await readData(page.request);
  const demoResponse = await page.request.post("/api/demo", { data: { revision: state.revision } });
  expect(demoResponse.ok()).toBeTruthy();
  state = await demoResponse.json() as DataEnvelope;
  expect(state.data.transactions.length).toBeGreaterThan(0);
  expect((await page.request.get("/api/conversations")).ok()).toBeTruthy();

  const data = structuredClone(state.data);
  const primary = data.accounts.find((account) => account.currency === "IDR") ?? data.accounts[0];
  const expenseCategory = data.categories.find((category) => category.kind === "expense");
  if (!primary || !expenseCategory) throw new Error("Demo data belum memiliki akun dan kategori pengeluaran.");
  const originalBalance = balance(primary, data.transactions);
  const expense: Transaction = { id: randomUUID(), accountId: primary.id, type: "expense", amountMinor: 12_500, currency: primary.currency, date: "2026-12-10", createdAt: new Date().toISOString(), merchant: "Uji API", categoryId: expenseCategory.id, note: "Transaksi integrasi", source: "manual" };
  state = await saveData(page.request, state, { ...data, transactions: [...data.transactions, expense] });
  const updatedPrimary = state.data.accounts.find((account) => account.id === primary.id);
  if (!updatedPrimary) throw new Error("Akun transaksi hilang setelah disimpan.");
  expect(balance(updatedPrimary, state.data.transactions)).toBe(originalBalance - expense.amountMinor);

  const pair = state.data.accounts.find((from) => state.data.accounts.some((to) => to.id !== from.id && to.currency === from.currency));
  if (!pair) throw new Error("Demo data belum memiliki dua akun bermata uang sama.");
  const destination = state.data.accounts.find((to) => to.id !== pair.id && to.currency === pair.currency);
  if (!destination) throw new Error("Akun tujuan transfer tidak tersedia.");
  const beforeFrom = balance(pair, state.data.transactions);
  const beforeTo = balance(destination, state.data.transactions);
  const transfer: Transaction = { id: randomUUID(), accountId: pair.id, type: "transfer", amountMinor: 8_000, currency: pair.currency, date: "2026-12-10", createdAt: new Date().toISOString(), merchant: "Transfer", categoryId: null, note: "Uji transfer", fromAccountId: pair.id, toAccountId: destination.id, source: "manual" };
  state = await saveData(page.request, state, { ...state.data, transactions: [...state.data.transactions, transfer] });
  const updatedFrom = state.data.accounts.find((account) => account.id === pair.id);
  const updatedTo = state.data.accounts.find((account) => account.id === destination.id);
  if (!updatedFrom || !updatedTo) throw new Error("Akun transfer hilang setelah disimpan.");
  expect(balance(updatedFrom, state.data.transactions)).toBe(beforeFrom - transfer.amountMinor);
  expect(balance(updatedTo, state.data.transactions)).toBe(beforeTo + transfer.amountMinor);

  const bill = state.data.bills[0];
  if (!bill) throw new Error("Demo data belum memiliki tagihan.");
  const billAccount = state.data.accounts.find((account) => account.id === bill.accountId);
  if (!billAccount) throw new Error("Akun tagihan tidak tersedia.");
  const billBefore = balance(billAccount, state.data.transactions);
  const billTransaction: Transaction = { id: randomUUID(), accountId: bill.accountId, type: "expense", amountMinor: bill.amountMinor, currency: bill.currency, date: "2026-12-10", createdAt: new Date().toISOString(), merchant: bill.name, categoryId: bill.categoryId, note: "Pembayaran uji", billId: bill.id, billDueDate: bill.dueDate, source: "manual" };
  state = await saveData(page.request, state, { ...state.data, transactions: [...state.data.transactions, billTransaction], bills: state.data.bills.map((item) => item.id === bill.id ? { ...item, dueDate: nextDueDate(item) } : item) });
  const updatedBillAccount = state.data.accounts.find((account) => account.id === bill.accountId);
  if (!updatedBillAccount) throw new Error("Akun tagihan hilang setelah pembayaran.");
  expect(balance(updatedBillAccount, state.data.transactions)).toBe(billBefore - bill.amountMinor);
  expect(state.data.transactions.filter((item) => item.billId === bill.id && item.billDueDate === bill.dueDate)).toHaveLength(1);

  const goal = state.data.goals[0];
  if (!goal) throw new Error("Demo data belum memiliki target tabungan.");
  const contribution = { id: randomUUID(), goalId: goal.id, date: "2026-12-10", amountMinor: 25_000, currency: goal.currency, note: "Setoran uji" };
  state = await saveData(page.request, state, { ...state.data, goalContributions: [...state.data.goalContributions, contribution] });
  expect(state.data.goalContributions).toContainEqual(expect.objectContaining({ id: contribution.id, goalId: goal.id }));
  const settings = await page.request.put("/api/settings", { data: { locale: "id", defaultCurrency: "USD", billReminders: false, weeklyRecapReminder: true } });
  expect(settings.ok()).toBeTruthy();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Impor data browser" })).toBeVisible();
  await page.screenshot({ path: "test-results/phase14-settings-390.png", fullPage: true });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.screenshot({ path: "test-results/phase14-settings-import-390.png" });

  const overLimit = { ...state.data, accounts: [...state.data.accounts, ...Array.from({ length: 10 }, (_, index) => ({ ...state.data.accounts[0]!, id: `over-limit-${index}` }))] };
  expect((await page.request.put("/api/data", { data: { data: overLimit, revision: state.revision } })).status()).toBe(403);
  expect((await readData(page.request)).data.accounts.length).toBe(state.data.accounts.length);

  const now = new Date().toISOString();
  const shareId = randomUUID();
  const sharedResponse = await page.request.put("/api/shared/links", { data: [{ id: shareId, accountIds: [primary.id], includeSummary: true, revoked: false, createdAt: now }] });
  expect(sharedResponse.ok()).toBeTruthy();
  const sharedLinks = await sharedResponse.json() as Array<{ id: string; token?: string }>;
  const token = sharedLinks.find((item) => item.id === shareId)?.token;
  expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  const recipient = await browser.newContext({ baseURL: "http://127.0.0.1:3002" });
  const sharedData = await (await recipient.request.get(`/api/shared/${token}`)).json() as AppData;
  expect(sharedData.accounts.map((account) => account.id)).toEqual([primary.id]);
  expect(JSON.stringify(sharedData)).not.toContain(data.accounts.find((account) => account.id !== primary.id)?.id ?? "__none__");
  expect((await recipient.request.get("/api/shared/not-a-real-token" )).status()).toBe(404);
  await recipient.close();

  const conversation = { id: randomUUID(), title: "Uji kepemilikan", createdAt: now, updatedAt: now, messages: [], modelId: "flowt-4-5" };
  expect((await page.request.post("/api/conversations", { data: conversation })).ok()).toBeTruthy();
  const b = await apiUser(browser, `bima-${suffix}@example.test`, "Bima Uji");
  expect((await b.request.get("/api/data")).status()).toBe(200);
  expect((await b.request.get(`/api/conversations/${conversation.id}`)).status()).toBe(404);
  expect((await b.request.patch(`/api/conversations/${conversation.id}`, { data: { title: "Pencurian" } })).status()).toBe(404);
  expect((await b.request.delete(`/api/conversations/${conversation.id}`)).status()).toBe(404);
  expect((await b.request.post(`/api/conversations/${conversation.id}/messages`, { data: { id: randomUUID(), role: "user", content: "x", parts: [], status: "done", createdAt: now } })).status()).toBe(404);
  const bState = await readData(b.request);
  expect((await b.request.put("/api/data", { data: { data: { ...bState.data, accounts: [primary] }, revision: bState.revision } })).status()).toBe(404);
  expect((await b.request.put("/api/shared/links", { data: [{ id: shareId, accountIds: [bState.data.accounts[0]?.id ?? "other"], includeSummary: false, revoked: true, createdAt: now }] })).status()).toBe(404);

  const revoked = await page.request.put("/api/shared/links", { data: [{ id: shareId, accountIds: [primary.id], includeSummary: true, revoked: true, createdAt: now }] });
  expect(revoked.ok()).toBeTruthy();
  expect((await recipientSafeGet(browser, token!)).status()).toBe(404);
  await b.context.close();

  const signOut = await page.request.post("/api/auth/sign-out", { data: {}, headers: { Origin: "http://127.0.0.1:3002" } });
  expect(signOut.ok(), `Sign-out returned ${signOut.status()}`).toBeTruthy();
  const login = await page.request.post("/api/auth/sign-in/email", { data: { email: emailA, password: passwordA } });
  expect(login.ok(), `Sign-in returned ${login.status()}`).toBeTruthy();
  expect((await readData(page.request)).data.transactions.length).toBeGreaterThan(0);

  const fresh = await browser.newContext({ baseURL: "http://127.0.0.1:3002" });
  expect((await fresh.request.post("/api/auth/sign-in/email", { data: { email: emailA, password: passwordA } })).ok()).toBeTruthy();
  expect((await readData(fresh.request)).data.transactions.length).toBeGreaterThan(0);
  const current = await readData(fresh.request);
  const cleared = await fresh.request.delete("/api/data", { data: { revision: current.revision } });
  expect(cleared.ok()).toBeTruthy();
  expect((await readData(fresh.request)).data.accounts).toHaveLength(0);
  await fresh.request.post("/api/auth/sign-out", { data: {}, headers: { Origin: "http://127.0.0.1:3002" } });
  expect((await fresh.request.get("/api/data")).status()).toBe(401);
  await fresh.close();
});

test("assistant proposal is stored as a draft and confirmed idempotently", async ({ page }) => {
  const suffix = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  await register(page.request, `ai-${suffix}@example.test`, "Uji AI");
  const demo = await page.request.post("/api/demo", { data: { revision: 0 } });
  expect(demo.ok()).toBeTruthy();
  const before = await readData(page.request), response = await page.request.post("/api/assistant", { data: { conversationId: randomUUID(), messages: [{ role: "user", content: "beli kopi 25rb pakai gopay" }], modelId: "flowt-4-5" } });
  expect(response.ok()).toBeTruthy();
  const body = await response.text(), card = body.split("\n").filter((line) => line.startsWith("data: ")).map((line) => JSON.parse(line.slice(6)) as { type: string; part?: { payload: Record<string, unknown> } }).find((event) => event.type === "card");
  const draftId = card?.part?.payload.serverDraftId;
  expect(typeof draftId).toBe("string");
  expect((await readData(page.request)).data.transactions).toHaveLength(before.data.transactions.length);
  const other = await page.context().browser()?.newContext({ baseURL: "http://127.0.0.1:3002" });
  if (!other) throw new Error("Browser context tidak tersedia.");
  await register(other.request, `other-${suffix}@example.test`, "User Lain");
  expect((await other.request.post(`/api/assistant/drafts/${draftId}/confirm`, { data: {} })).status()).toBe(404);
  await other.close();
  const payload = card?.part?.payload ?? {};
  const edit = { type: "expense", amountMinor: 30_000, accountId: String(payload.accountId), categoryId: String(payload.categoryId), date: String(payload.date), merchant: "Kopi edit", note: "Draf diperbarui" };
  expect((await page.request.patch(`/api/assistant/drafts/${draftId}`, { data: { ...edit, accountId: "akun-milik-user-lain" } })).status()).toBe(400);
  expect((await page.request.patch(`/api/assistant/drafts/${draftId}`, { data: edit })).ok()).toBeTruthy();
  const first = await page.request.post(`/api/assistant/drafts/${draftId}/confirm`, { data: {} });
  const second = await page.request.post(`/api/assistant/drafts/${draftId}/confirm`, { data: {} });
  expect(first.ok()).toBeTruthy(); expect(second.ok()).toBeTruthy();
  const firstResult = await first.json() as { resultId: string };
  const secondResult = await second.json() as { resultId: string };
  expect(secondResult.resultId).toBe(firstResult.resultId);
  const after = await readData(page.request);
  expect(after.data.transactions).toHaveLength(before.data.transactions.length + 1);
  expect(after.data.transactions.find((row) => row.id === firstResult.resultId)).toMatchObject({ amountMinor: 30_000, merchant: "Kopi edit", type: "expense" });
  const proposalAgain = await page.request.post("/api/assistant", { data: { conversationId: randomUUID(), messages: [{ role: "user", content: "beli nasi 20rb pakai gopay" }], modelId: "flowt-4-5" } });
  const rejectedBody = await proposalAgain.text(), rejectedCard = rejectedBody.split("\n").filter((line) => line.startsWith("data: ")).map((line) => JSON.parse(line.slice(6)) as { type: string; part?: { payload: Record<string, unknown> } }).find((event) => event.type === "card");
  const rejectedDraftId = String(rejectedCard?.part?.payload.serverDraftId ?? "");
  expect(rejectedDraftId).not.toBe("");
  expect((await page.request.post(`/api/assistant/drafts/${rejectedDraftId}/reject`, { data: {} })).ok()).toBeTruthy();
  expect((await readData(page.request)).data.transactions).toHaveLength(after.data.transactions.length);
});

test("assistant upload rejects fake and encrypted PDFs before provider use", async ({ page }) => {
  const suffix = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  await register(page.request, `upload-${suffix}@example.test`, "Uji Upload");
  const fake = await page.request.post("/api/assistant/upload", { multipart: { file: { name: "fake.pdf", mimeType: "application/pdf", buffer: Buffer.from("ini bukan PDF") } } });
  expect(fake.status()).toBe(415);
  const encrypted = await page.request.post("/api/assistant/upload", { multipart: { file: { name: "locked.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7\n1 0 obj << /Encrypt 2 0 R >> endobj\n%%EOF") } } });
  expect(encrypted.status()).toBe(422);
  const demo = await page.request.post("/api/demo", { data: { revision: 0 } });
  expect(demo.ok()).toBeTruthy();
  const state = await readData(page.request), account = state.data.accounts[0], category = state.data.categories.find((item) => item.kind === "expense");
  if (!account || !category) throw new Error("Data demo tidak punya akun/kategori untuk menguji impor.");
  const batchId = randomUUID(), input = { type: "expense", amountMinor: 35_000, accountId: account.id, categoryId: category.id, merchant: "Uji statement", date: "2026-12-10", note: "Impor uji" };
  const firstImport = await page.request.post("/api/imports", { data: { batchId, inputs: [input] } });
  const retryImport = await page.request.post("/api/imports", { data: { batchId, inputs: [input] } });
  expect(firstImport.ok()).toBeTruthy(); expect(retryImport.ok()).toBeTruthy();
  const firstSaved = await firstImport.json() as DataEnvelope, saved = await retryImport.json() as DataEnvelope;
  expect(saved.revision).toBe(firstSaved.revision);
  expect(saved.data.transactions.filter((row) => row.importBatchId === batchId)).toHaveLength(1);
});

async function recipientSafeGet(browser: Browser, token: string) {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:3002" });
  const response = await context.request.get(`/api/shared/${token}`);
  await context.close();
  return response;
}
