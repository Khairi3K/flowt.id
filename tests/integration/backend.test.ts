import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq, sql } from "drizzle-orm";
import { user, userProfiles, accounts, conversations, sharedViews, userSettings } from "@/server/db/schema";
import { closeDatabase, db } from "@/server/db/client";
import { loadUserDemo, readAppData, replaceAppData } from "@/server/db/app-data";
import { filterSharedData } from "@/domain/shared-view";
import { importLocalData } from "@/server/db/import-local";
import { createDemoData } from "@/data/seed/demo";
import { demoConversations } from "@/data/seed/demo-conversations";

describe("PostgreSQL backend integration on isolated PGlite", () => {
  beforeAll(async () => {
    await migrate(db as never, { migrationsFolder: "drizzle" });
    await db.insert(user).values([
      { id: "user-a", name: "Ayu", email: "a@example.test" },
      { id: "user-b", name: "Bima", email: "b@example.test" },
      { id: "user-c", name: "Citra", email: "c@example.test" },
    ]);
  });

  afterAll(async () => { await closeDatabase?.(); });

  it("applies migrations and scopes read/demo data to each account", async () => {
    const loaded = await loadUserDemo("user-a", "Ayu", 0);
    const other = await readAppData("user-b", "Bima");
    expect(loaded.data.accounts.length).toBeGreaterThan(0);
    expect(loaded.data.transactions.length).toBeGreaterThan(0);
    expect((await readAppData("user-a", "Ayu")).data.accounts).toHaveLength(loaded.data.accounts.length);
    expect(other.data.accounts).toHaveLength(0);
    expect(loaded.data.accounts[0]?.id).not.toBe(other.data.accounts[0]?.id);
  });

  it("rejects foreign data and enforces the free plan on the server", async () => {
    const a = (await readAppData("user-a", "Ayu")).data;
    const b = await readAppData("user-b", "Bima");
    await expect(replaceAppData("user-b", { ...b.data, accounts: [a.accounts[0]!] }, b.revision)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await db.insert(userProfiles).values({ userId: "user-b", name: "Bima" }).onConflictDoNothing();
    const tooMany = Array.from({ length: 11 }, (_, index) => ({ ...a.accounts[0]!, id: `limited-${index}` }));
    await expect(replaceAppData("user-b", { ...b.data, accounts: tooMany }, b.revision)).rejects.toMatchObject({ code: "PLAN_LIMIT" });
    expect((await readAppData("user-b", "Bima")).data.accounts).toHaveLength(0);
  });

  it("rolls back data replacement when insertion fails midway", async () => {
    const before = await readAppData("user-a", "Ayu");
    await db.execute(sql.raw("CREATE FUNCTION reject_test_transaction() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'forced failure'; END $$"));
    await db.execute(sql.raw("CREATE TRIGGER reject_test_transaction BEFORE INSERT ON transactions FOR EACH ROW WHEN (NEW.merchant = 'FAIL') EXECUTE FUNCTION reject_test_transaction()"));
    const bad = {
      ...before.data,
      transactions: [...before.data.transactions, {
        id: "forced-failure", accountId: before.data.accounts[0]!.id, type: "expense", amountMinor: 1,
        currency: before.data.accounts[0]!.currency, date: "2026-12-10", createdAt: "2026-12-10T00:00:00.000Z",
        merchant: "FAIL", categoryId: before.data.categories.find((category) => category.kind === "expense")!.id, note: "",
      }],
    };
    await expect(replaceAppData("user-a", bad, before.revision)).rejects.toThrow();
    const after = await readAppData("user-a", "Ayu");
    expect(after.revision).toBe(before.revision);
    expect(after.data.accounts).toEqual(before.data.accounts);
    expect(after.data.transactions).toEqual(before.data.transactions);
  });

  it("filters a shared view and removes identifiers for hidden accounts", async () => {
    const { data } = await readAppData("user-a", "Ayu");
    const visible = data.accounts[0]!;
    const hidden = data.accounts[1]!;
    const result = filterSharedData(data, { id: "share", accountIds: [visible.id], includeSummary: false, revoked: false, createdAt: new Date().toISOString() });
    const serialized = JSON.stringify(result);
    expect(result?.accounts.map((row) => row.id)).toEqual([visible.id]);
    expect(serialized).not.toContain(hidden.id);
    expect(result?.profile.id).toBe("shared-view");
    expect(result?.rates).toHaveLength(0);
  });

  it("persists data using an atomic profile revision", async () => {
    const state = await readAppData("user-b", "Bima");
    const saved = await replaceAppData("user-b", state.data, state.revision);
    await expect(replaceAppData("user-b", state.data, state.revision)).rejects.toMatchObject({ code: "CONFLICT" });
    const profile = await db.select().from(userProfiles).where(eq(userProfiles.userId, "user-b"));
    expect(profile[0]?.revision).toBe(saved.revision);
    expect(await db.select().from(accounts).where(eq(accounts.userId, "user-b"))).toHaveLength(0);
  });

  it("imports local data once, remaps IDs, and stores only shared token hashes", async () => {
    const initial = await readAppData("user-c", "Citra");
    const local = createDemoData("2026-12-10");
    const result = await importLocalData("user-c", "Citra", {
      data: local,
      settings: { locale: "id", defaultCurrency: "USD", billReminders: false, weeklyRecapReminder: true },
      conversations: demoConversations.slice(0, 1),
      sharedLinks: [{ id: "local-share", accountIds: [local.accounts[0]!.id], includeSummary: true, revoked: false, createdAt: new Date().toISOString() }],
    }, initial.revision);
    expect(result.data.accounts).toHaveLength(local.accounts.length);
    expect(result.data.accounts[0]?.id).not.toBe(local.accounts[0]?.id);
    expect((await db.select().from(userSettings).where(eq(userSettings.userId, "user-c")))[0]?.settings).toMatchObject({ defaultCurrency: "USD" });
    expect(await db.select().from(conversations).where(eq(conversations.userId, "user-c"))).toHaveLength(1);
    expect(result.links[0]?.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const stored = await db.select().from(sharedViews).where(eq(sharedViews.userId, "user-c"));
    expect(stored[0]?.tokenHash).not.toBe(result.links[0]?.token);
    await expect(importLocalData("user-c", "Citra", {
      data: local, settings: { locale: "id", defaultCurrency: "USD", billReminders: false, weeklyRecapReminder: true }, conversations: [], sharedLinks: [],
    }, result.revision)).rejects.toMatchObject({ code: "ALREADY_IMPORTED" });
    expect((await readAppData("user-c", "Citra")).data.accounts).toHaveLength(local.accounts.length);
  });
});
