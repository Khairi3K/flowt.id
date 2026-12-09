import { createManualTransactions } from "./manual-transactions";
import type { ManualTransactionForm } from "./schemas";
import type { AppData, Bill, Transaction } from "./types";
import { nextBillDueDate } from "./bills";

export interface DeletedTransactionSnapshot {
  transactions: Transaction[];
  bills: Bill[];
}

function transactionFamily(data: AppData, transaction: Transaction): Transaction[] {
  const parentId = transaction.relatedTransactionId ?? (transaction.type === "transfer" ? transaction.id : undefined);
  if (!parentId) return [transaction];
  const parent = data.transactions.find((item) => item.id === parentId && item.type === "transfer");
  const fee = data.transactions.find((item) => item.relatedTransactionId === parentId);
  if (parent) return fee ? [parent, fee] : [parent];
  return [transaction];
}

export function updateTransactionData(
  data: AppData,
  transactionId: string,
  input: ManualTransactionForm,
  feeId: string,
  createdAt: string,
): AppData {
  const original = data.transactions.find((item) => item.id === transactionId);
  if (!original) throw new Error("Transaksi tidak ditemukan.");
  if (input.type !== original.type) throw new Error("Jenis transaksi tidak bisa diubah.");
  const family = transactionFamily(data, original);
  const familyIds = new Set(family.map((item) => item.id));
  const previousBill = original.billId;
  const previousBillDueDate = original.billDueDate;
  const linkedBill = data.bills.find((bill) => bill.id === previousBill);
  const canRewindBill = Boolean(linkedBill && previousBillDueDate && nextBillDueDate(linkedBill, previousBillDueDate) === linkedBill.dueDate);
  const working: AppData = {
    ...data,
    transactions: data.transactions.filter((item) => !familyIds.has(item.id)),
    bills: data.bills.map((bill) => bill.id === previousBill && previousBillDueDate && canRewindBill ? { ...bill, dueDate: previousBillDueDate } : bill),
  };
  const records = createManualTransactions(input, working, {
    transactionId,
    feeTransactionId: family.find((item) => item.relatedTransactionId === original.id)?.id ?? feeId,
    createdAt: original.createdAt || createdAt,
  });
  if (original.type === "transfer") {
    const fee = records.find((item) => item.type === "expense");
    const transfer = records.find((item) => item.type === "transfer");
    if (fee && transfer) fee.relatedTransactionId = transfer.id;
  }
  if (original.billId && original.billId === (records[0]?.billId) && previousBillDueDate && !canRewindBill) {
    const payment = records.find((item) => item.billId === original.billId);
    if (payment) payment.billDueDate = previousBillDueDate;
  }
  return {
    ...working,
    transactions: [...working.transactions, ...records],
  };
}

export function deleteTransactionData(
  data: AppData,
  transactionId: string,
): { data: AppData; snapshot: DeletedTransactionSnapshot } {
  const transaction = data.transactions.find((item) => item.id === transactionId);
  if (!transaction) throw new Error("Transaksi tidak ditemukan.");
  const removed = transactionFamily(data, transaction);
  const ids = new Set(removed.map((item) => item.id));
  const billIds = new Set(removed.flatMap((item) => item.billId ? [item.billId] : []));
  const bills = data.bills.filter((bill) => billIds.has(bill.id));
  return {
    data: {
      ...data,
      transactions: data.transactions.filter((item) => !ids.has(item.id)),
      bills: data.bills.map((bill) => {
        const payment = removed.find((item) => item.billId === bill.id);
        return payment?.billDueDate && nextBillDueDate(bill, payment.billDueDate) === bill.dueDate ? { ...bill, dueDate: payment.billDueDate } : bill;
      }),
    },
    snapshot: { transactions: removed, bills },
  };
}

export function restoreTransactionData(data: AppData, snapshot: DeletedTransactionSnapshot): AppData {
  if (snapshot.transactions.some((removed) => data.transactions.some((item) => item.id === removed.id))) {
    throw new Error("Transaksi ini sudah ada dan tidak dapat dipulihkan.");
  }
  if (snapshot.transactions.some((removed) => removed.billId && data.transactions.some((item) => item.billId === removed.billId && item.billDueDate === removed.billDueDate))) {
    throw new Error("Tagihan ini sudah dibayar dengan transaksi lain.");
  }
  return {
    ...data,
    transactions: [...data.transactions, ...snapshot.transactions],
    bills: data.bills.map((bill) => snapshot.bills.find((saved) => saved.id === bill.id) ?? bill),
  };
}
