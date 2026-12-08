import type { ManualTransactionForm } from "./schemas";
import { manualTransactionSchema } from "./schemas";
import type { Account, AppData, Bill, Transaction } from "./types";

interface TransactionIds {
  transactionId: string;
  feeTransactionId: string;
  createdAt: string;
}

function accountById(accounts: readonly Account[], id: string): Account {
  const account = accounts.find((item) => item.id === id);
  if (!account) throw new Error("Akun yang dipilih sudah tidak tersedia.");
  return account;
}

function unpaidBill(data: AppData, billId: string, accountId: string): Bill {
  const bill = data.bills.find((item) => item.id === billId);
  if (!bill || bill.paid) throw new Error("Tagihan ini sudah dibayar atau tidak tersedia.");
  if (bill.accountId !== accountId) throw new Error("Pilih akun yang terhubung ke tagihan.");
  if (data.transactions.some((transaction) => transaction.billId === billId)) {
    throw new Error("Tagihan ini sudah memiliki transaksi pembayaran.");
  }
  return bill;
}

export function createManualTransactions(
  input: ManualTransactionForm,
  data: AppData,
  ids: TransactionIds,
): Transaction[] {
  const value = manualTransactionSchema.parse(input);
  if (value.type === "transfer") {
    const from = accountById(data.accounts, value.fromAccountId);
    const to = accountById(data.accounts, value.toAccountId);
    if (from.currency !== to.currency) {
      throw new Error("Transfer antar mata uang berbeda belum didukung.");
    }
    const transfer: Transaction = {
      id: ids.transactionId,
      accountId: from.id,
      type: "transfer",
      amountMinor: value.amountMinor,
      currency: from.currency,
      date: value.date,
      createdAt: ids.createdAt,
      merchant: "Transfer",
      categoryId: null,
      note: value.note,
      fromAccountId: from.id,
      toAccountId: to.id,
    };
    if (value.feeAmountMinor === 0) return [transfer];
    const feeCategory = data.categories.find((category) => category.id === "other-expense");
    if (!feeCategory) throw new Error("Kategori pengeluaran belum tersedia.");
    return [
      transfer,
      {
        id: ids.feeTransactionId,
        accountId: from.id,
        type: "expense",
        amountMinor: value.feeAmountMinor,
        currency: from.currency,
        date: value.date,
        createdAt: ids.createdAt,
        merchant: "Biaya admin transfer",
        categoryId: feeCategory.id,
        note: value.note,
        relatedTransactionId: transfer.id,
      },
    ];
  }

  const account = accountById(data.accounts, value.accountId);
  const category = data.categories.find((item) => item.id === value.categoryId);
  if (!category || category.kind !== value.type) {
    throw new Error("Pilih kategori yang sesuai dengan jenis transaksi.");
  }
  const bill = value.type === "expense" && value.billId
    ? unpaidBill(data, value.billId, account.id)
    : null;
  if (bill && (bill.currency !== account.currency || bill.amountMinor !== value.amountMinor)) {
    throw new Error("Nominal dan mata uang harus sama dengan tagihan.");
  }
  const transaction: Transaction = {
    id: ids.transactionId,
    accountId: account.id,
    type: value.type,
    amountMinor: value.amountMinor,
    currency: account.currency,
    date: value.date,
    createdAt: ids.createdAt,
    merchant: value.merchant,
    categoryId: category.id,
    note: value.note,
    ...(bill ? { billId: bill.id } : {}),
  };
  return [transaction];
}

export function appendManualTransactions(
  data: AppData,
  transactions: readonly Transaction[],
): AppData {
  const billIds = new Set(transactions.flatMap((transaction) => transaction.billId ? [transaction.billId] : []));
  return {
    ...data,
    transactions: [...data.transactions, ...transactions],
    bills: data.bills.map((bill) => billIds.has(bill.id) ? { ...bill, paid: true } : bill),
  };
}
