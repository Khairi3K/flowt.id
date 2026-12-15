"use client";

import type { ReactNode } from "react";
import { AlertCircle, ArrowDownLeft, ArrowUpRight, BriefcaseBusiness, Check, CircleHelp, Clock3, FileText, LockKeyhole, ReceiptText, ShoppingBag, UserRound, WalletCards, type LucideIcon } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { formatMoney } from "@/lib/money";
import { EmptyIllustration, type EmptyIllustrationName } from "@/components/illustrations/empty-illustration";
import { useLocale } from "@/i18n/use-locale";

const statusConfig: Record<string, { id: string; en: string; tone: string; Icon: LucideIcon }> = {
  draft: { id: "Draf", en: "Draft", tone: "neutral", Icon: FileText },
  sent: { id: "Terkirim", en: "Sent", tone: "info", Icon: ArrowUpRight },
  due: { id: "Jatuh tempo", en: "Due", tone: "warning", Icon: Clock3 },
  overdue: { id: "Terlambat", en: "Overdue", tone: "danger", Icon: AlertCircle },
  paid: { id: "Lunas", en: "Paid", tone: "success", Icon: Check },
  locked: { id: "Terkunci", en: "Locked", tone: "neutral", Icon: LockKeyhole },
};

export function StatusChip({ status }: { status: keyof typeof statusConfig }) {
  const locale = useLocale();
  const item = statusConfig[status]!;
  return <span className={`biz-status biz-status--${item.tone}`}><item.Icon size={14} aria-hidden="true" />{item[locale]}</span>;
}

export function EntityIcon({ kind, className = "" }: { kind: string; className?: string }) {
  const iconMap: Record<string, LucideIcon> = { invoice: ReceiptText, bill: ShoppingBag, sale: ArrowDownLeft, expense: ArrowUpRight, transfer: BriefcaseBusiness, owner: UserRound, contact: UserRound, item: BriefcaseBusiness, journal: FileText, team: UserRound, cash: WalletCards };
  const Icon = iconMap[kind] ?? CircleHelp;
  return <span className={`biz-entity-icon ${className}`}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>;
}

export function Avatar({ name }: { name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "?";
  return <span aria-hidden="true" className="biz-avatar">{initials}</span>;
}

export function KpiCard({ label, amountMinor, comparison, children, quietZero = false }: { label: string; amountMinor: number; comparison?: string; children?: ReactNode; quietZero?: boolean }) {
  const locale = useLocale();
  return <div className="biz-kpi"><p className="biz-kpi__label">{label}</p>{quietZero && amountMinor === 0 ? <p className="biz-kpi__empty">{locale === "id" ? "Belum ada nilai" : "Nothing outstanding"}</p> : <p className="biz-kpi__value">{formatMoney(amountMinor, "IDR")}</p>}{comparison && <p className="biz-kpi__compare">{comparison}</p>}{children}</div>;
}

export function AgingBar({ values, labels }: { values: readonly number[]; labels?: readonly string[] }) {
  const locale = useLocale();
  const names = labels ?? (locale === "id" ? ["Belum jatuh tempo", "1–30 hari", "31–60 hari", ">60 hari"] : ["Not yet due", "1–30 days", "31–60 days", ">60 days"]);
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  const tones = ["biz-aging__segment--current", "biz-aging__segment--soon", "biz-aging__segment--late", "biz-aging__segment--old"];
  return <div className="biz-aging" role="img" aria-label={names.map((name, index) => `${name}: ${formatMoney(values[index] ?? 0, "IDR")}`).join("; ")}>
    <div className="biz-aging__bar">{values.map((value, index) => <span key={names[index]} className={tones[index]} style={{ width: `${total === 0 ? 0 : (Math.max(0, value) / total) * 100}%` }} />)}</div>
    <div className="biz-aging__legend">{names.map((name, index) => <span key={name}><i className={tones[index]} />{name}</span>)}</div>
  </div>;
}

export function SectionHeader({ title, href, actionLabel }: { title: string; href?: string; actionLabel?: string }) {
  return <div className="biz-section-heading"><h2>{title}</h2>{href && <a href={href}>{actionLabel ?? "Lihat semua"}</a>}</div>;
}

export function SetupChecklist({ title, complete, steps }: { title: string; complete: number; steps: readonly { label: string; done: boolean; href?: string }[] }) {
  return <section className="biz-setup"><div className="flex items-center justify-between gap-3"><strong>{title}</strong><span className="text-caption text-muted">{complete}/{steps.length}</span></div><div className="biz-setup__progress"><span style={{ width: `${steps.length ? (complete / steps.length) * 100 : 0}%` }} /></div><ul>{steps.map((step) => <li key={step.label} className={`biz-setup__item ${step.done ? "biz-setup__item--done" : ""}`}><span className="biz-setup__check">{step.done && <Check size={14} aria-hidden="true" />}</span>{step.href ? <a href={step.href}>{step.label}</a> : step.label}</li>)}</ul></section>;
}

export function ReportRow({ title, metric, href, icon = "journal" }: { title: string; metric: string; href: string; icon?: string }) {
  return <a href={href} className="biz-report-row"><EntityIcon kind={icon} /><span><strong>{title}</strong><small>{metric}</small></span><span className="biz-report-row__spark" aria-hidden="true"><i /><i /><i /><i /><i /></span><span aria-hidden="true">›</span></a>;
}

export function BusinessSkeleton({ shape = "row" }: { shape?: "row" | "card" | "chart" }) {
  return <div aria-hidden="true" className={`biz-skeleton biz-skeleton--${shape}`}><span /><span /><span /></div>;
}

export function InvoiceRow(props: Omit<Parameters<typeof ListRow>[0], "icon">) { return <ListRow {...props} icon="invoice" />; }
export function BillRow(props: Omit<Parameters<typeof ListRow>[0], "icon">) { return <ListRow {...props} icon="bill" />; }
export function ActivityRow(props: Omit<Parameters<typeof ListRow>[0], "icon"> & { icon?: string }) { return <ListRow {...props} />; }

export function EmptyState({ title, description, action, children, illustration = "folder" }: { title: string; description: string; action?: ReactNode; children?: ReactNode; illustration?: EmptyIllustrationName }) {
  return <div className="biz-empty"><EmptyIllustration name={illustration} /><h2>{title}</h2><p>{description}</p>{action}{children}</div>;
}

export function CashFlowChart({ data, summary, locale }: { data: readonly { label: string; inMinor: number; outMinor: number }[]; summary: string; locale: "id" | "en" }) {
  const series = data.map((row) => ({ ...row, net: row.inMinor - row.outMinor }));
  const label = locale === "id" ? "Arus kas masuk dan keluar per bulan" : "Monthly cash inflow and outflow";
  return <div className="biz-chart-wrap">
    <p className="sr-only" role="img" aria-label={`${label}. ${summary}`} />
    {data.length ? <div role="img" aria-label={`${label}. ${summary}`} className="biz-chart">
      <ResponsiveContainer width="100%" height="100%"><AreaChart data={series} margin={{ top: 12, right: 6, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-line)" strokeDasharray="2 4" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--color-muted)", fontSize: 11 }} />
        <Tooltip formatter={(value) => formatMoney(Number(value), "IDR")} contentStyle={{ borderColor: "var(--color-line)", borderRadius: "var(--radius-control)" }} />
        <Area type="monotone" dataKey="inMinor" name={locale === "id" ? "Masuk" : "In"} stroke="var(--color-primary)" fill="var(--color-surface-tint)" fillOpacity={0.42} strokeWidth={2} isAnimationActive={false} />
        <Area type="monotone" dataKey="outMinor" name={locale === "id" ? "Keluar" : "Out"} stroke="var(--color-muted)" fill="var(--color-surface-muted)" fillOpacity={0.56} strokeWidth={2} isAnimationActive={false} />
      </AreaChart></ResponsiveContainer>
    </div> : <div className="biz-chart biz-chart--empty" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>}
    <div className="biz-chart-legend"><span><i className="biz-chart-legend__in" />{locale === "id" ? "Masuk" : "In"}</span><span><i className="biz-chart-legend__out" />{locale === "id" ? "Keluar" : "Out"}</span></div>
  </div>;
}

export function ListRow({ name, detail, amount, status, icon = "invoice", href }: { name: string; detail: string; amount?: number; status?: keyof typeof statusConfig; icon?: string; href?: string }) {
  const content = <><EntityIcon kind={icon} /><span className="biz-list-row__main"><strong title={name}>{name}</strong><small title={detail}>{detail}</small></span>{amount !== undefined && <span className="biz-list-row__amount"><strong>{formatMoney(amount, "IDR")}</strong>{status && <StatusChip status={status} />}</span>}</>;
  return href ? <a href={href} className="biz-list-row">{content}</a> : <div className="biz-list-row">{content}</div>;
}
