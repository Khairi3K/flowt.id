import type { AppData, Bill, Transaction } from "./types";

export type BillStatus = "overdue" | "today" | "soon" | "upcoming" | "paid";

function utcDate(date: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError("Tanggal tidak valid.");
  const value = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(value.getTime()) || value.toISOString().slice(0, 10) !== date) throw new RangeError("Tanggal tidak valid.");
  return value;
}
function iso(date: Date): string { return date.toISOString().slice(0, 10); }
function daysBetween(a: string, b: string): number {
  return Math.floor((utcDate(b).getTime() - utcDate(a).getTime()) / 86_400_000);
}

export function nextBillDueDate(bill: Bill, from = bill.dueDate): string {
  const date = utcDate(from);
  if (bill.recurrence === "once") return from;
  if (bill.recurrence === "weekly") { date.setUTCDate(date.getUTCDate() + 7); return iso(date); }
  const day = bill.anchorDay ?? utcDate(bill.dueDate).getUTCDate();
  const month = bill.anchorMonth ?? utcDate(bill.dueDate).getUTCMonth();
  if (bill.recurrence === "monthly") {
    const nextMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1, 12));
    nextMonth.setUTCDate(Math.min(day, new Date(Date.UTC(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 0, 12)).getUTCDate()));
    return iso(nextMonth);
  }
  const nextYear = date.getUTCFullYear() + 1;
  const result = new Date(Date.UTC(nextYear, month, 1, 12));
  result.setUTCDate(Math.min(day, new Date(Date.UTC(nextYear, month + 1, 0, 12)).getUTCDate()));
  return iso(result);
}

export function isBillPaidForDueDate(bill: Bill, transactions: readonly Transaction[], dueDate = bill.dueDate): boolean {
  return transactions.some((item) => item.type === "expense" && item.billId === bill.id && (item.billDueDate ?? dueDate) === dueDate);
}

function previousDueDate(bill: Bill): string {
  const current = utcDate(bill.dueDate);
  if (bill.recurrence === "weekly") { current.setUTCDate(current.getUTCDate() - 7); return iso(current); }
  const day = bill.anchorDay ?? utcDate(bill.dueDate).getUTCDate();
  if (bill.recurrence === "monthly") {
    const previousMonth = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1, 12));
    previousMonth.setUTCDate(Math.min(day, new Date(Date.UTC(previousMonth.getUTCFullYear(), previousMonth.getUTCMonth() + 1, 0, 12)).getUTCDate()));
    return iso(previousMonth);
  }
  if (bill.recurrence === "yearly") {
    const year = current.getUTCFullYear() - 1;
    const month = bill.anchorMonth ?? current.getUTCMonth();
    const previousYear = new Date(Date.UTC(year, month, 1, 12));
    previousYear.setUTCDate(Math.min(day, new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate()));
    return iso(previousYear);
  }
  return bill.dueDate;
}

export function isBillPaidThisPeriod(bill: Bill, transactions: readonly Transaction[], today: string): boolean {
  if (bill.recurrence === "once" || today >= bill.dueDate) return false;
  const previous = previousDueDate(bill);
  return transactions.some((item) => item.type === "expense" && item.billId === bill.id && (item.billDueDate ?? previous) === previous && item.date <= today);
}

export function billStatus(bill: Bill, transactions: readonly Transaction[], today: string): BillStatus {
  if (isBillPaidForDueDate(bill, transactions) || isBillPaidThisPeriod(bill, transactions, today)) return "paid";
  const days = daysBetween(today, bill.dueDate);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 7) return "soon";
  return "upcoming";
}

export function billsByStatus(data: AppData, today: string): Record<BillStatus, Bill[]> {
  const result: Record<BillStatus, Bill[]> = { overdue: [], today: [], soon: [], upcoming: [], paid: [] };
  for (const bill of data.bills) result[billStatus(bill, data.transactions, today)].push(bill);
  for (const bills of Object.values(result)) bills.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name, "id"));
  return result;
}

export function recordBillPayment(data: AppData, transaction: Transaction): AppData {
  if (!transaction.billId) return { ...data, transactions: [...data.transactions, transaction] };
  const bill = data.bills.find((item) => item.id === transaction.billId);
  if (!bill) throw new Error("Tagihan tidak ditemukan.");
  const dueDate = transaction.billDueDate ?? bill.dueDate;
  const dueBill = { ...bill, dueDate: nextBillDueDate(bill, dueDate) };
  return { ...data, transactions: [...data.transactions, { ...transaction, billDueDate: dueDate }], bills: data.bills.map((item) => item.id === bill.id ? dueBill : item) };
}

