"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRepositoryData } from "@/data/repositories/hooks";
import { billStatus } from "@/domain/bills";
import { formatMoney } from "@/lib/money";
import { formatLocalDate, jakartaDate } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

export function BillDetailPage() {
  const { billId } = useParams<{ billId: string }>(); const query = useRepositoryData(); const today = jakartaDate();
  if (query.isPending) return <main className="mx-auto max-w-3xl p-4"><div className="h-40 flowt-skeleton rounded-card bg-surface" /></main>;
  const data = query.data; const bill = data?.bills.find((item) => item.id === billId);
  if (!data || !bill) return <main className="mx-auto max-w-3xl p-4"><Link href="/bills" className="text-primary inline-flex min-h-control-sm items-center underline">{t("billBack")}</Link><p className="mt-6">{t("billNotFound")}</p></main>;
  const history = data.transactions.filter((item) => item.billId === bill.id).toSorted((a, b) => b.date.localeCompare(a.date));
  return <main className="mx-auto grid max-w-3xl gap-4 p-4 pb-24 lg:pb-8"><Link href="/bills" className="text-body-sm text-primary inline-flex min-h-control-sm items-center underline">{t("billBack")}</Link><header><p className="text-caption text-muted">{t("billDetail")}</p><h1 className="text-h1 font-title">{bill.name}</h1></header>
    <Card><p className="text-body-sm text-muted">{t("billAmount")}</p><p className="mt-1 text-h2 font-title tabular-nums">{formatMoney(bill.amountMinor, bill.currency)}</p><dl className="mt-4 grid gap-3 sm:grid-cols-2"><div><dt className="text-caption text-muted">{t("billNextDue")}</dt><dd>{formatLocalDate(bill.dueDate, "d MMMM yyyy")}</dd></div><div><dt className="text-caption text-muted">{t("billStatus")}</dt><dd>{t(({ overdue: "billOverdue", today: "billToday", soon: "billSoon", upcoming: "billUpcoming", paid: "billPaid" } as const)[billStatus(bill, data.transactions, today)])}</dd></div><div><dt className="text-caption text-muted">{t("billCategory")}</dt><dd>{data.categories.find((item) => item.id === bill.categoryId)?.name ?? t("reportExpense")}</dd></div><div><dt className="text-caption text-muted">{t("billDefaultAccount")}</dt><dd>{data.accounts.find((item) => item.id === bill.accountId)?.name ?? t("accountDeleted")}</dd></div></dl><Link href={`/add?billId=${encodeURIComponent(bill.id)}`} className="mt-5 inline-flex min-h-control-md items-center rounded-control bg-primary px-4 font-title text-on-primary">{t("billPay")}</Link></Card>
    <section className="grid gap-3"><h2 className="text-h2 font-title">{t("billPaymentHistory")}</h2>{history.length ? history.map((item) => <Card key={item.id} className="flex items-center justify-between gap-3"><div><p className="font-title">{formatLocalDate(item.date, "d MMMM yyyy")}</p><p className="text-body-sm text-muted">{t("billNextDue")} {formatLocalDate(item.billDueDate ?? bill.dueDate, "d MMM yyyy")}</p></div><div className="text-right"><p className="font-title tabular-nums">{formatMoney(item.amountMinor, item.currency)}</p><Link href={`/transactions/${item.id}`} className="text-caption text-primary underline">{t("billViewTransaction")}</Link></div></Card>) : <Card><p className="text-body-sm text-muted">{t("billNoPayments")}</p></Card>}</section>
  </main>;
}
