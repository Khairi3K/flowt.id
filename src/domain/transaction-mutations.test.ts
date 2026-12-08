import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { accountBalance } from "./balances";
import { deleteTransactionData, restoreTransactionData, updateTransactionData } from "./transaction-mutations";
import { createManualTransactions } from "./manual-transactions";
import type { ManualTransactionForm } from "./schemas";

const expense: ManualTransactionForm = { type: "expense", amountMinor: 40_000, accountId: "acc-bca", categoryId: "food", merchant: "Toko", date: "2026-12-08", note: "" };
const ids = { transactionId: "tx-one", feeTransactionId: "tx-fee", createdAt: "2026-12-08T12:00:00.000Z" };

describe("transaction mutations", () => {
  it("updates an existing expense without changing type or double counting its balance", () => {
    const data = createDemoData();
    const tx = createManualTransactions(expense, data, ids)[0]!;
    const before = { ...data, transactions: [...data.transactions, tx] };
    const changed = updateTransactionData(before, tx.id, { ...expense, amountMinor: 75_000, merchant: "Pasar" }, "new-fee", ids.createdAt);
    expect(changed.transactions.find((item) => item.id === tx.id)).toMatchObject({ amountMinor: 75_000, merchant: "Pasar" });
    expect(accountBalance(data.accounts[0]!, changed.transactions)).toBe(accountBalance(data.accounts[0]!, before.transactions) - 35_000);
    expect(() => updateTransactionData(before, tx.id, { type: "income", amountMinor: 75_000, accountId: "acc-bca", categoryId: "salary", merchant: "Gaji", date: tx.date, note: "" }, "new-fee", ids.createdAt)).toThrow(/Jenis transaksi/);
  });

  it("updates or removes transfer fees as a linked expense", () => {
    const data = createDemoData();
    const [transfer, fee] = createManualTransactions({ type: "transfer", amountMinor: 100_000, fromAccountId: "acc-bca", toAccountId: "acc-mandiri", feeAmountMinor: 2_500, date: "2026-12-08", note: "" }, data, ids);
    const before = { ...data, transactions: [...data.transactions, transfer!, fee!] };
    const changed = updateTransactionData(before, transfer!.id, { type: "transfer", amountMinor: 200_000, fromAccountId: "acc-bca", toAccountId: "acc-mandiri", feeAmountMinor: 3_000, date: "2026-12-08", note: "" }, "unused", ids.createdAt);
    expect(changed.transactions.find((item) => item.relatedTransactionId === transfer!.id)).toMatchObject({ id: fee!.id, amountMinor: 3_000 });
    const withoutFee = updateTransactionData(changed, transfer!.id, { type: "transfer", amountMinor: 200_000, fromAccountId: "acc-bca", toAccountId: "acc-mandiri", feeAmountMinor: 0, date: "2026-12-08", note: "" }, "unused", ids.createdAt);
    expect(withoutFee.transactions.some((item) => item.id === fee!.id)).toBe(false);
  });

  it("deletes and restores a transfer and its fee together", () => {
    const data = createDemoData();
    const [transfer, fee] = createManualTransactions({ type: "transfer", amountMinor: 100_000, fromAccountId: "acc-bca", toAccountId: "acc-mandiri", feeAmountMinor: 2_500, date: "2026-12-08", note: "" }, data, ids);
    const before = { ...data, transactions: [...data.transactions, transfer!, fee!] };
    const removed = deleteTransactionData(before, transfer!.id);
    expect(removed.snapshot.transactions.map((item) => item.id)).toEqual([transfer!.id, fee!.id]);
    expect(restoreTransactionData(removed.data, removed.snapshot).transactions).toHaveLength(before.transactions.length);
  });

  it("deletes a bill payment and undo restores its paid status and balance", () => {
    const data = createDemoData();
    const bill = data.bills[0]!;
    const payment = createManualTransactions({ ...expense, amountMinor: bill.amountMinor, categoryId: "bills", merchant: bill.name, billId: bill.id }, data, ids)[0]!;
    const before = { ...data, transactions: [...data.transactions, payment], bills: data.bills.map((item) => item.id === bill.id ? { ...item, paid: true } : item) };
    const removed = deleteTransactionData(before, payment.id);
    expect(removed.data.bills.find((item) => item.id === bill.id)?.paid).toBe(false);
    const restored = restoreTransactionData(removed.data, removed.snapshot);
    expect(restored.bills.find((item) => item.id === bill.id)?.paid).toBe(true);
    expect(accountBalance(data.accounts[0]!, restored.transactions)).toBe(accountBalance(data.accounts[0]!, before.transactions));
  });
});
