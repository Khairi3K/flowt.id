import { afterEach, describe, expect, it, vi } from "vitest";
import { LocalRepository } from "./local";
import { ApiRepository } from "./api";
import type { Repository } from "./types";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { summarizeMonth } from "@/domain/monthly-summary";
import { getMonthBudget } from "@/domain/budget";
import { billsByStatus } from "@/domain/bills";
import { goalProgress } from "@/domain/goals";
import { weeklyRecap } from "@/domain/weekly-recap";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
    clear: () => values.clear(),
    key: (index) => [...values.keys()][index] ?? null,
    get length() { return values.size; },
  } as Storage;
}

function apiRepository(storage: Storage): Repository {
  const backing = new LocalRepository(storage);
  let revision = 0;
  let settings: unknown = undefined;
  let links: unknown[] = [];
  let conversations: unknown[] = [];
  let quota = 0;
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), "http://flowt.test");
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : undefined;
    let value: unknown;
    let status = 200;
    if (url.pathname === "/api/data" && (!init?.method || init.method === "GET")) value = { data: await backing.getData(), revision };
    else if (url.pathname === "/api/data" && init?.method === "PUT") { await backing.saveData(body?.data as Awaited<ReturnType<Repository["getData"]>>); revision += 1; value = { data: await backing.getData(), revision }; }
    else if (url.pathname === "/api/data" && init?.method === "DELETE") { await backing.clearAll(); conversations = []; quota = 0; links = []; revision += 1; value = { data: await backing.getData(), revision }; }
    else if (url.pathname === "/api/demo") { const data = await backing.loadDemo(); revision += 1; value = { data, revision }; }
    else if (url.pathname === "/api/settings" && (!init?.method || init.method === "GET")) value = settings ?? { locale: "id", defaultCurrency: "IDR", billReminders: true, weeklyRecapReminder: true };
    else if (url.pathname === "/api/settings") { settings = body; value = body; }
    else if (url.pathname === "/api/shared/links" && (!init?.method || init.method === "GET")) value = links;
    else if (url.pathname === "/api/shared/links") { links = body as unknown as unknown[]; value = links; }
    else if (url.pathname === "/api/conversations" && (!init?.method || init.method === "GET")) value = conversations;
    else if (url.pathname === "/api/conversations" && init?.method === "POST") { conversations = [body, ...conversations]; value = body; status = 201; }
    else if (url.pathname.startsWith("/api/conversations/")) {
      const id = decodeURIComponent(url.pathname.split("/").at(-1) ?? "");
      const index = conversations.findIndex((item) => (item as { id?: string }).id === id);
      if (init?.method === "DELETE") { conversations = conversations.filter((_, row) => row !== index); value = { id }; }
      else if (init?.method === "PATCH" && index >= 0) { conversations[index] = { ...(conversations[index] as Record<string, unknown>), ...(body ?? {}) }; value = conversations[index]; }
      else value = index >= 0 ? conversations[index] : null;
    }
    else if (url.pathname === "/api/assistant/quota" && init?.method === "POST") value = ++quota;
    else if (url.pathname.startsWith("/api/assistant/quota")) value = quota;
    else return Response.json({ error: { code: "NOT_FOUND" } }, { status: 404 });
    return Response.json(value, { status });
  }));
  return new ApiRepository();
}

afterEach(() => vi.unstubAllGlobals());

async function runFinancialContract(repository: Repository) {
  const data = await repository.loadDemo();
  const month = data.transactions[0]!.date.slice(0, 7);
  const today = `${month}-10`;
  const income = summarizeMonth(data.transactions, month, data.rates);
  const account = data.accounts[0]!;
  const balance = accountBalance(account, data.transactions);
  const combined = totalBalanceIdr(data.accounts, data.transactions, data.rates);
  const budget = getMonthBudget({ month, budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, baseCurrency: "IDR", today });
  const bills = billsByStatus(data, today);
  const goal = data.goals[0] ? goalProgress(data.goals[0], data.goalContributions, today) : null;
  const recap = weeklyRecap(data, today);
  await repository.saveData({ ...data, profile: { ...data.profile, name: "Ayu Kontrak" } });
  const persisted = await repository.getData();
  return { income, balance, combined, budget, bills, goal, recap, profileName: persisted.profile.name, transactionCount: persisted.transactions.length };
}

describe.each(["local", "api"] as const)("repository contract: %s", (mode) => {
  function repository() {
    const storage = memoryStorage();
    return mode === "local" ? new LocalRepository(storage) : apiRepository(storage);
  }

  it("produces the same financial calculations and persists contract mutations", async () => {
    const result = await runFinancialContract(repository());
    expect(result.profileName).toBe("Ayu Kontrak");
    expect(result.transactionCount).toBeGreaterThan(0);
    expect(result.combined).toBeGreaterThan(0);
    expect(result.income.incomeMinor).toBeGreaterThan(0);
    expect(result.budget.month).toMatch(/^\d{4}-\d{2}$/);
    expect(result.recap.transactionCount).toBeGreaterThanOrEqual(0);
  });

  it("stores settings, conversations, quota, and clears per-user data", async () => {
    const repo = repository();
    await repo.loadDemo();
    await repo.saveSettings({ locale: "id", defaultCurrency: "USD", billReminders: false, weeklyRecapReminder: true });
    await repo.saveConversation({ id: "contract-chat", title: "Tes", messages: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    expect((await repo.getSettings()).defaultCurrency).toBe("USD");
    expect(await repo.getConversation("contract-chat")).not.toBeNull();
    expect(await repo.consumeAssistantQuota("2026-12-10", 2)).toBe(1);
    await repo.clearAll();
    expect((await repo.getData()).accounts).toHaveLength(0);
    expect(await repo.getConversation("contract-chat")).toBeNull();
  });
});

it("keeps financial calculations identical between local and API repositories", async () => {
  const local = await runFinancialContract(new LocalRepository(memoryStorage()));
  const api = await runFinancialContract(apiRepository(memoryStorage()));
  expect(api).toEqual(local);
});
