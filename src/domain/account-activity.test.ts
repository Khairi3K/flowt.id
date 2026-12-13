import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { accountBalance } from "./balances";
import {
  deleteAccountData,
  saveAccountData,
  summarizeAccount,
  transactionsForAccount,
} from "./account-activity";

describe("account activity", () => {
  it("summarizes income and expense for one account and leaves transfers out", () => {
    const data = createDemoData();
    const account = data.accounts[0]!;
    const transaction = data.transactions.find((item) => item.accountId === account.id)!;
    const summary = summarizeAccount(account, [
      { ...transaction, type: "income", amountMinor: 50_000 },
      { ...transaction, id: "expense", type: "expense", amountMinor: 15_000 },
      {
        ...transaction,
        id: "transfer",
        type: "transfer",
        fromAccountId: account.id,
        toAccountId: "acc-mandiri",
      },
      { ...transaction, id: "owner-flow", type: "expense", ownerFlow: "contribution", amountMinor: 80_000 },
      { ...transaction, id: "moved-source", type: "expense", movedToWorkspaceId: "biz-demo", amountMinor: 70_000 },
    ]);
    expect(summary).toEqual({ incomeMinor: 50_000, expenseMinor: 15_000 });
  });

  it("includes incoming and outgoing transfers in account history", () => {
    const data = createDemoData();
    const transaction = data.transactions[0]!;
    const rows = transactionsForAccount("acc-mandiri", [
      { ...transaction, fromAccountId: "acc-mandiri", toAccountId: "acc-bca", type: "transfer" },
      { ...transaction, id: "other", accountId: "acc-gopay" },
    ]);
    expect(rows.map((item) => item.id)).toEqual([transaction.id]);
  });

  it("blocks deleting accounts with transactions or bills", () => {
    const data = createDemoData();
    expect(() => deleteAccountData(data, "acc-bca")).toThrow(/riwayat transaksi/);
    const noActivity = {
      ...data,
      accounts: [...data.accounts, {
        id: "new", name: "Baru", institutionId: "other", type: "other" as const,
        currency: "IDR" as const, openingBalanceMinor: 0, color: "blue",
      }],
    };
    expect(deleteAccountData(noActivity, "new").accounts).toHaveLength(data.accounts.length);
    const withBill = {
      ...noActivity,
      bills: [...data.bills, { ...data.bills[0]!, id: "new-bill", accountId: "new" }],
    };
    expect(() => deleteAccountData(withBill, "new")).toThrow(/tagihan/);
  });

  it("prevents changing currency after transactions and preserves opening balance", () => {
    const data = createDemoData();
    const account = data.accounts[0]!;
    expect(() => saveAccountData(data, { ...account, currency: "USD" })).toThrow(/Mata uang/);
    expect(accountBalance(account, [])).toBe(account.openingBalanceMinor);
  });

  it("also protects currency when a bill still references the account", () => {
    const data = createDemoData();
    const account = {
      ...data.accounts.find((item) => item.id === "acc-wise")!,
      id: "bill-account",
    };
    expect(() => saveAccountData(data, { ...account, currency: "SGD" })).not.toThrow();
    const withBill = {
      ...data,
      accounts: [...data.accounts, account],
      bills: [...data.bills, { ...data.bills[0]!, id: "bill-new", accountId: account.id }],
    };
    expect(() => saveAccountData(withBill, { ...account, currency: "SGD" })).toThrow(/Mata uang/);
  });
  it("protects accounts linked to a goal until the goal moves to another account", () => {
    const data = createDemoData();
    const account = { ...data.accounts.find((item) => item.id === "acc-wise")!, id: "goal-account" };
    const goal = { ...data.goals[0]!, accountId: account.id };
    const withGoal = { ...data, accounts: [...data.accounts, account], goals: [goal] };
    expect(() => deleteAccountData(withGoal, account.id)).toThrow(/target/);
    expect(() => saveAccountData(withGoal, { ...account, currency: "SGD" })).toThrow(/Mata uang/);
  });
});
