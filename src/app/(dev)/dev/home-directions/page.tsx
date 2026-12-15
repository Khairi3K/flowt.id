import { notFound } from "next/navigation";
import Link from "next/link";
import { createDemoData } from "@/data/seed/demo";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { summarizeMonth } from "@/domain/monthly-summary";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { Robot } from "@/components/illustrations/robot";
import { Logo } from "@/components/layout/logo";

type Props = { searchParams: Promise<{ lang?: string }> };

export default async function HomeDirectionsPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await searchParams;
  const locale = lang === "en" ? "en" : "id";
  const today = jakartaDate();
  const data = createDemoData(today);
  const balance = totalBalanceIdr(data.accounts, data.transactions, data.rates);
  const monthly = summarizeMonth(data.transactions, today.slice(0, 7), data.rates);
  const recent = data.transactions.toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const labels = locale === "id"
    ? { greeting: "Halo, Dita", balance: "Total saldo", ai: "Tanya Flowt AI", aiHint: "Catat, cek, dan ringkas lewat obrolan.", quick: "Akses cepat", accounts: "Akun", month: "Bulan ini", income: "Pemasukan", expense: "Pengeluaran", activity: "Transaksi terbaru", a: "A · Ringkasan berurutan", b: "B · Pengeluaran sebagai fokus", c: "C · Aktivitas sebagai garis waktu", reason: "Varian A dipilih: ringkasan saldo langsung diikuti AI, akses cepat, lalu rincian akun dan aktivitas." }
    : { greeting: "Hello, Dita", balance: "Total balance", ai: "Ask Flowt AI", aiHint: "Record, check, and review by chat.", quick: "Shortcuts", accounts: "Accounts", month: "This month", income: "Income", expense: "Expenses", activity: "Recent activity", a: "A · Ordered overview", b: "B · Spending first", c: "C · Activity timeline", reason: "Variant A is selected: the balance leads into Flowt AI, shortcuts, accounts, and recent activity." };
  return <main data-template="T1" className="home-directions-page">
    <header className="home-directions-heading"><p>UX-5</p><h1>{locale === "id" ? "Arah Home" : "Home directions"}</h1><p>{labels.reason}</p></header>
    <div className="home-directions-grid">
      {(["A", "B", "C"] as const).map((variant) => <section key={variant} data-home-direction={variant} className="home-direction-card">
        <h2>{variant === "A" ? labels.a : variant === "B" ? labels.b : labels.c}</h2>
        <div className={`home-direction-preview home-direction-preview--${variant.toLowerCase()}`}>
          <header className="home-direction-hero"><Logo tone="light" className="h-6 w-auto" alt="Flowt" /><strong>{labels.greeting}</strong><span>{labels.balance}</span><b>{formatMoney(balance)}</b></header>
          <Link href="/assistant" className="home-direction-ai"><span><strong>{labels.ai}</strong><small>{labels.aiHint}</small><em>{locale === "id" ? "Ringkas pengeluaran" : "Summarize spending"}</em></span><Robot variant="bust" size={80} /></Link>
          <section><h3>{labels.quick}</h3><div className="home-direction-shortcuts"><Link href="/add">{locale === "id" ? "Tambah" : "Add"}</Link><Link href="/expenses">{locale === "id" ? "Biaya" : "Spending"}</Link><Link href="/budget">Budget</Link><Link href="/transactions">{locale === "id" ? "Riwayat" : "Activity"}</Link></div></section>
          <section><h3>{labels.accounts}</h3><ul className="home-direction-accounts">{data.accounts.slice(0, 3).map((account) => <li key={account.id}><span>{account.name}</span><strong>{formatMoney(accountBalance(account, data.transactions), account.currency)}</strong></li>)}</ul></section>
          <section className="home-direction-month"><h3>{labels.month}</h3><div><span>{labels.income}</span><strong>{formatMoney(monthly.incomeMinor)}</strong><span>{labels.expense}</span><strong>{formatMoney(monthly.expenseMinor)}</strong></div></section>
          <section><h3>{labels.activity}</h3><ul className="home-direction-activity">{recent.map((transaction) => <li key={transaction.id}><span>{transaction.merchant || transaction.note || (locale === "id" ? "Transaksi" : "Transaction")}</span><strong>{formatMoney(transaction.type === "income" ? transaction.amountMinor : -transaction.amountMinor, transaction.currency)}</strong></li>)}</ul></section>
        </div>
      </section>)}
    </div>
  </main>;
}
