import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { accountBalance, totalBalanceIdr } from "./balances";
import { appendManualTransactions, createManualTransactions } from "./manual-transactions";
import { manualTransactionSchema } from "./schemas";
import type { ManualTransactionForm } from "./schemas";

const ids = {
  transactionId: "tx-new",
  feeTransactionId: "tx-fee",
  createdAt: "2026-12-08T10:00:00.000Z",
};
const expense: ManualTransactionForm = {
  type: "expense", amountMinor: 25_000, accountId: "acc-bca", categoryId: "exp-dining",
  merchant: "Warung", date: "2026-12-31", note: "Makan", billId: "",
};

describe("manual transaction domain", () => {
  it("validates positive integer amounts and valid dates", () => {
    expect(manualTransactionSchema.safeParse(expense).success).toBe(true);
    expect(manualTransactionSchema.safeParse({ ...expense, amountMinor: 0 }).success).toBe(false);
    expect(manualTransactionSchema.safeParse({ ...expense, amountMinor: 1.5 }).success).toBe(false);
    expect(manualTransactionSchema.safeParse({ ...expense, amountMinor: Number.MAX_SAFE_INTEGER + 1 }).success).toBe(false);
    expect(manualTransactionSchema.safeParse({ ...expense, date: "2026-02-30" }).success).toBe(false);
  });

  it("records income and expense in the selected account currency", () => {
    const data = createDemoData();
    const records = createManualTransactions(expense, data, ids);
    expect(accountBalance(data.accounts[0]!, records)).toBe(
      data.accounts[0]!.openingBalanceMinor - expense.amountMinor,
    );
    const income = createManualTransactions({
      ...expense, type: "income", categoryId: "inc-salary", merchant: "Freelance",
    }, data, ids);
    expect(accountBalance(data.accounts[0]!, income)).toBe(
      data.accounts[0]!.openingBalanceMinor + expense.amountMinor,
    );
  });

  it("moves money once between accounts and excludes transfers from month totals", () => {
    const data = createDemoData();
    const before = totalBalanceIdr(data.accounts, data.transactions, data.rates);
    const [transfer] = createManualTransactions({
      type: "transfer", amountMinor: 100_000, fromAccountId: "acc-bca",
      toAccountId: "acc-mandiri", feeAmountMinor: 0, date: "2026-12-31", note: "",
    }, data, ids);
    expect(transfer?.type).toBe("transfer");
    expect(accountBalance(data.accounts[0]!, [transfer!])).toBe(data.accounts[0]!.openingBalanceMinor - 100_000);
    expect(accountBalance(data.accounts[1]!, [transfer!])).toBe(data.accounts[1]!.openingBalanceMinor + 100_000);
    expect(totalBalanceIdr(data.accounts, [...data.transactions, transfer!], data.rates)).toBe(before);
    const [returnTransfer] = createManualTransactions({
      type: "transfer", amountMinor: 100_000, fromAccountId: "acc-mandiri",
      toAccountId: "acc-bca", feeAmountMinor: 0, date: "2026-12-31", note: "",
    }, data, { ...ids, transactionId: "tx-return" });
    expect(accountBalance(data.accounts[0]!, [transfer!, returnTransfer!])).toBe(data.accounts[0]!.openingBalanceMinor);
    expect(accountBalance(data.accounts[1]!, [transfer!, returnTransfer!])).toBe(data.accounts[1]!.openingBalanceMinor);
  });

  it("stores a transfer fee as a separate expense and rejects mismatched accounts", () => {
    const data = createDemoData();
    const records = createManualTransactions({
      type: "transfer", amountMinor: 100_000, fromAccountId: "acc-bca",
      toAccountId: "acc-mandiri", feeAmountMinor: 2_500, date: "2026-12-08", note: "",
    }, data, ids);
    expect(records.map((item) => item.type)).toEqual(["transfer", "expense"]);
    expect(accountBalance(data.accounts[0]!, records)).toBe(data.accounts[0]!.openingBalanceMinor - 102_500);
    expect(() => manualTransactionSchema.parse({
      type: "transfer", amountMinor: 1000, fromAccountId: "acc-bca",
      toAccountId: "acc-bca", feeAmountMinor: 0, date: "2026-12-08", note: "",
    })).toThrow(/berbeda/);
    expect(() => createManualTransactions({
      type: "transfer", amountMinor: 1000, fromAccountId: "acc-bca",
      toAccountId: "acc-wise", feeAmountMinor: 0, date: "2026-12-08", note: "",
    }, data, ids)).toThrow(/mata uang berbeda/);
  });

  it("links one bill occurrence to an expense and advances its due date without double deduction", () => {
    const data = createDemoData();
    const bill = data.bills[0]!;
    const records = createManualTransactions({
      ...expense, amountMinor: bill.amountMinor, categoryId: "exp-utilities", billId: bill.id,
    }, data, ids);
    const next = appendManualTransactions(data, records);
    expect(next.transactions.at(-1)?.billId).toBe(bill.id);
    expect(next.bills.find((item) => item.id === bill.id)?.dueDate).toBe("2027-01-12");
    expect(accountBalance(data.accounts[0]!, next.transactions)).toBe(
      accountBalance(data.accounts[0]!, data.transactions) - bill.amountMinor,
    );
    expect(createManualTransactions({
      ...expense, amountMinor: bill.amountMinor, categoryId: "exp-utilities", billId: bill.id,
    }, next, { ...ids, transactionId: "second" })[0]?.billDueDate).toBe("2027-01-12");
    const oneTime = { ...bill, recurrence: "once" as const };
    const single = { ...data, bills: [oneTime, ...data.bills.slice(1)] };
    const paidOnce = appendManualTransactions(single, createManualTransactions({ ...expense, amountMinor: oneTime.amountMinor, categoryId: oneTime.categoryId, billId: oneTime.id }, single, ids));
    expect(() => createManualTransactions({ ...expense, amountMinor: oneTime.amountMinor, categoryId: oneTime.categoryId, billId: oneTime.id }, paidOnce, { ...ids, transactionId: "once-again" })).toThrow(/sudah dibayar/);
  });
});
