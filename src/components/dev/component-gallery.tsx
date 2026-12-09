"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, Coffee, Plus, Receipt,
  Search, Sparkles, Wallet,
} from "lucide-react";
import type { Account, AppData, Category } from "@/domain/types";
import { Money } from "@/components/patterns/money";
import { AmountInput } from "@/components/patterns/amount-input";
import { PageHeader } from "@/components/patterns/page-header";
import { MonthSwitcher } from "@/components/patterns/month-switcher";
import { PeriodSelect } from "@/components/patterns/period-select";
import { DateStepper } from "@/components/patterns/date-stepper";
import { StatTile } from "@/components/patterns/stat-tile";
import { QuickAction } from "@/components/patterns/quick-action";
import { ActionCard } from "@/components/patterns/action-card";
import { PromoBanner } from "@/components/patterns/promo-banner";
import { InsightCard } from "@/components/patterns/insight-card";
import { ListRow } from "@/components/patterns/list-row";
import { SectionHeader } from "@/components/patterns/section-header";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { EmptyState } from "@/components/patterns/empty-state";
import { SearchField } from "@/components/patterns/search-field";
import { AddAccountSpecimen, AddTransactionSpecimen } from "./gallery-specimens";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ChipGroup } from "@/components/ui/chip-group";
import { Coachmark } from "@/components/ui/coachmark";
import { FieldTrigger } from "@/components/ui/field-trigger";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useUiStore } from "@/stores/ui-store";
import { MenuIllustration, type MenuIllustrationName } from "@/components/illustrations/menu-illustration";

const illustrationNames: MenuIllustrationName[] = ["record", "transfer", "upload", "assistant", "report", "cashflow", "budget", "bill", "goal", "account", "recap", "help", "premium", "settings", "share"];

function Section({ id, title, children }: { id: string; title: string; children: import("react").ReactNode }) {
  return <section data-gallery-section={id} aria-labelledby={`${id}-title`} className="grid min-w-0 content-start gap-4 rounded-card border border-line bg-surface p-4 sm:p-5"><h2 id={`${id}-title`} className="text-h2 font-h2 text-ink">{title}</h2><div className="grid min-w-0 gap-4">{children}</div></section>;
}

export function ComponentGallery({ data, today, institutions }: { data: AppData; today: string; institutions: { id: string; name: string; country: string; currency: string; monogram: string }[] }) {
  const [amount, setAmount] = useState(0);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [period, setPeriod] = useState<"monthly" | "weekly" | "yearly">("monthly");
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [chips, setChips] = useState<string | string[]>("all");
  const transaction = data.transactions[0];
  const account = data.accounts[0];
  const category = data.categories.find((item) => item.id === transaction?.categoryId) ?? data.categories[0];
  const expense = transaction?.amountMinor ?? 0;
  const income = data.transactions.find((item) => item.type === "income")?.amountMinor ?? 0;
  const icon = (Icon: typeof Wallet) => <Icon className="size-icon-md" aria-hidden="true" />;

  return <div className="grid gap-4">
    <Section id="ux3-assets" title="Aset Flowt">
      <p className="text-body-sm text-muted">Ikon vektor dengan grid 46×46, empat nada, dan arah cahaya yang sama.</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">{illustrationNames.map((name) => <div key={name} data-asset={name} className="grid min-h-28 content-center justify-items-center gap-2 rounded-card bg-surface-muted p-3"><span className="grid size-16 place-items-center rounded-panel bg-surface-tint"><MenuIllustration name={name} className="size-12" /></span><span className="text-caption text-center text-ink">{name === "assistant" ? "Flowt AI" : name === "record" ? "Catat transaksi" : name === "cashflow" ? "Arus kas" : name === "recap" ? "Rekap mingguan" : name[0]?.toUpperCase() + name.slice(1)}</span></div>)}</div>
    </Section>
    <Section id="ui-button" title="Button"><div className="flex flex-wrap items-center gap-2">{(["primary", "outline", "dark", "danger", "accent", "ghost", "link"] as const).map((variant) => <Button key={variant} variant={variant}>{variant}</Button>)}<Button size="sm">Kecil</Button><Button size="lg">Besar</Button><Button loading>Memuat</Button><Button disabled>Nonaktif</Button><Button asChild variant="outline"><Link href="/home">As child</Link></Button></div></Section>
    <Section id="ui-icon-button" title="Icon button"><div className="flex gap-2"><IconButton label="Tambah" onClick={() => toast.message("Tambah")}>{icon(Plus)}</IconButton><IconButton label="Cari" shape="square">{icon(Search)}</IconButton><IconButton label="Notifikasi" disabled>{icon(Bell)}</IconButton></div></Section>
    <Section id="ui-card" title="Card"><div className="grid gap-3 sm:grid-cols-3"><Card>Permukaan kartu</Card><Card tone="muted">Kartu sekunder</Card><Card tone="tint">Sorotan ringan</Card></div></Section>
    <Section id="ui-tabs" title="Tabs"><Tabs defaultValue="expense"><TabsList><TabsTrigger value="expense">Pengeluaran</TabsTrigger><TabsTrigger value="income">Pemasukan</TabsTrigger><TabsTrigger value="transfer">Transfer</TabsTrigger></TabsList><TabsContent value="expense">Konten tab pengeluaran</TabsContent><TabsContent value="income">Konten tab pemasukan</TabsContent><TabsContent value="transfer">Konten tab transfer</TabsContent></Tabs><Tabs defaultValue="month"><TabsList variant="segmented"><TabsTrigger value="month" variant="segmented">Bulan</TabsTrigger><TabsTrigger value="year" variant="segmented">Tahun</TabsTrigger></TabsList><TabsContent value="month">Ringkasan bulanan</TabsContent><TabsContent value="year">Ringkasan tahunan</TabsContent></Tabs></Section>
    <Section id="ui-chip-group" title="Chip group"><ChipGroup label="Filter akun" options={[{ value: "all", label: "Semua" }, { value: "bank", label: "Bank" }, { value: "cash", label: "Tunai" }]} value={chips} onValueChange={setChips} /><ChipGroup label="Kategori pilihan" selectionMode="multiple" options={data.categories.slice(2, 6).map((item) => ({ value: item.id, label: item.name }))} value={Array.isArray(chips) ? chips : []} onValueChange={setChips} /></Section>
    <Section id="ui-chip" title="Chip"><div className="flex flex-wrap gap-2"><Chip>Sering dipakai</Chip><Chip variant="suggestion" icon={icon(Coffee)}>Kopi</Chip><Chip variant="account" institution={account?.institutionId ?? "FL"}>{account?.name ?? "Akun"}</Chip><Chip variant="add-account" onClick={() => toast.message("Tambah akun")}/><Chip href="/accounts">Lihat akun</Chip></div></Section>
    <Section id="ui-badge" title="Badge"><div className="flex flex-wrap gap-2"><Badge variant="new"/><Badge variant="premium"/><Badge variant="status">Aktif</Badge></div></Section>
    <Section id="ui-input" title="Input"><Input label="Nama merchant" placeholder="Contoh: toko"/><Input label="Pencarian" labelVisibility="hidden" placeholder="Cari transaksi" startIcon={icon(Search)} value={search} onChange={(e) => setSearch(e.currentTarget.value)}/><Input label="Nominal tidak valid" defaultValue="Rp--" error="Periksa nominal yang dimasukkan."/><Input label="Petunjuk" helperText="Nama yang muncul di riwayat transaksi."/></Section>
    <Section id="ui-textarea" title="Textarea"><Textarea label="Catatan transaksi" placeholder="Tambahkan catatan" helperText="Opsional, hanya terlihat oleh Anda."/><Textarea label="Catatan dengan error" error="Catatan terlalu panjang." defaultValue="Catatan"/></Section>
    <Section id="ui-field-trigger" title="Field trigger"><FieldTrigger label="Pilih akun" value={account?.name} icon={icon(Wallet)} onClick={() => toast.message("Pilih akun")}/><FieldTrigger label="Kategori" placeholder="Pilih kategori" onClick={() => toast.message("Pilih kategori")}/></Section>
    <Section id="ui-switch" title="Switch"><Switch label="Sembunyikan saldo" checked={switchOn} onCheckedChange={setSwitchOn}/><Switch label="Fitur nonaktif" checked={false} onCheckedChange={() => undefined} disabled/></Section>
    <Section id="ui-progress-bar" title="Progress bar"><ProgressBar label="Budget aman" value={48} showValue/><ProgressBar label="Mendekati batas" value={84} showValue/><ProgressBar label="Budget terlampaui" value={120} showValue/></Section>
    <Section id="ui-avatar" title="Avatar"><div className="flex items-center gap-3"><Avatar src="/avatar-demo.svg" alt="Avatar demo" fallback="KD" size="lg"/><Avatar fallback="KD"/><Avatar fallback="BC" variant="monogram"/><Avatar fallback="DP" size="sm"/></div></Section>
    <Section id="ui-skeleton" title="Skeleton"><div className="grid gap-3 sm:grid-cols-2"><Skeleton variant="row"/><Skeleton variant="card"/><Skeleton variant="circle"/></div></Section>
    <Section id="ui-responsive-dialog" title="Responsive dialog"><Button data-testid="responsive-dialog-trigger" onClick={() => setDialogOpen(true)}>Buka dialog</Button><ResponsiveDialog open={dialogOpen} onOpenChange={setDialogOpen} title="Pilih kategori" description="Dialog menjadi sheet di layar kecil."><div className="grid gap-3">{data.categories.slice(2, 5).map((item) => <ListRow key={item.id} title={item.name} leading={<CategoryIcon category={item}/>} onClick={() => setDialogOpen(false)}/>)}</div></ResponsiveDialog></Section>
    <Section id="ui-alert-dialog" title="Alert dialog"><AlertDialog title="Hapus transaksi?" description="Transaksi yang dihapus tidak dapat dipulihkan." trigger={<Button variant="danger">Hapus transaksi</Button>} onConfirm={() => toast.success("Transaksi dihapus")}/></Section>
    <Section id="ui-toast" title="Toast"><div className="flex flex-wrap gap-2"><Button onClick={() => toast.message("Perubahan disimpan")}>Default</Button><Button variant="outline" onClick={() => toast.success("Transaksi berhasil disimpan")}>Sukses</Button><Button variant="danger" onClick={() => toast.error("Terjadi kendala")}>Error</Button></div></Section>
    <Section id="ui-coachmark" title="Coachmark"><Coachmark>Catat transaksi lebih cepat dari tombol tambah.</Coachmark></Section>

    <Section id="pattern-money" title="Money"><div className="grid gap-3"><Money amountMinor={income} size="h1" tone="income"/><Money amountMinor={expense} size="title" tone="expense"/><Money amountMinor={expense}/><Money amountMinor={-expense}/><ToggleBalances/></div></Section>
    <Section id="pattern-amount-input" title="Amount input"><AmountInput valueMinor={amount} onValueChange={setAmount} showKeypad/></Section>
    <Section id="pattern-page-header" title="Page header"><div className="overflow-hidden rounded-card border border-line"><PageHeader variant="hero" title="Ringkasan" action={<IconButton label="Notifikasi" className="text-on-primary border-0">{icon(Bell)}</IconButton>}/><PageHeader variant="back" title="Detail transaksi"/><PageHeader variant="tabs" title="Tambah transaksi" tabs={[{value:"manual",label:"Manual"},{value:"ai",label:"Flowt AI"}]} tabValue="manual" onTabChange={() => undefined}/></div></Section>
    <Section id="pattern-month-switcher" title="Month switcher"><MonthSwitcher month={month} onMonthChange={setMonth} currentMonth={today.slice(0,7)}/></Section>
    <Section id="pattern-period-select" title="Period select"><PeriodSelect value={period} onValueChange={setPeriod}/></Section>
    <Section id="pattern-date-stepper" title="Date stepper"><DateStepper date={date} onDateChange={setDate}/></Section>
    <Section id="pattern-stat-tile" title="Stat tile"><div className="grid gap-3 sm:grid-cols-2"><StatTile label="Pemasukan" amountMinor={income} direction="income" icon={icon(ArrowDownLeft)}/><StatTile label="Pengeluaran" amountMinor={expense} direction="expense" icon={icon(ArrowUpRight)}/></div></Section>
    <Section id="pattern-quick-action" title="Quick action"><div className="flex flex-wrap gap-2"><QuickAction href="/transactions" label="Tambah transaksi" icon={icon(Plus)}/><QuickAction href="/accounts" label="Akun saya" icon={icon(Wallet)}/><QuickAction href="/reports" label="Laporan" icon={icon(Receipt)}/></div></Section>
    <Section id="pattern-action-card" title="Action card"><ActionCard title="Catat transaksi" description="Masukkan pemasukan atau pengeluaran." href="/transactions" icon={icon(Plus)}/></Section>
    <Section id="pattern-promo-banner" title="Promo banner"><PromoBanner title="Atur keuangan bersama" description="Buat tampilan bersama untuk keluarga." href="/premium" actionLabel="Pelajari fitur"/></Section>
    <Section id="pattern-insight-card" title="Insight card"><InsightCard icon={icon(Sparkles)}>Pengeluaran kategori {category?.name ?? "lainnya"} terlihat pada transaksi terbaru.</InsightCard></Section>
    <Section id="pattern-list-row" title="List row"><div><ListRow title={transaction?.merchant ?? "Transaksi"} subtitle={transaction?.date ?? today} leading={<CategoryIcon category={category!}/>} trailing={<Money amountMinor={expense} tone="expense"/>} href="/transactions"/><ListRow title={account?.name ?? "Akun"} subtitle="Saldo tersedia" leading={icon(Wallet)} trailing={<ChevronRight aria-hidden="true"/>} onClick={() => undefined}/></div></Section>
    <Section id="pattern-section-header" title="Section header"><SectionHeader title="Transaksi terbaru" actionLabel="Lihat semua" actionHref="/transactions" leading={icon(Receipt)}/></Section>
    <Section id="pattern-category-icon" title="Category icon"><div className="flex flex-wrap gap-3">{data.categories.map((item) => <div key={item.id} className="grid justify-items-center gap-1"><CategoryIcon category={item}/><span className="text-caption text-muted">{item.name}</span></div>)}</div></Section>
    <Section id="pattern-empty-state" title="Empty state"><EmptyState title="Belum ada transaksi" description="Transaksi yang Anda tambahkan akan muncul di sini." actionLabel="Tambah transaksi" href="/transactions"/></Section>
    <Section id="pattern-search-field" title="Search field"><SearchField value={search} onValueChange={setSearch}/></Section>

    <Section id="layout-motion" title="Tata letak dan gerak">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flowt-section rounded-card border border-line bg-canvas p-4">
          <h3 className="text-title font-title">Ritme jarak</h3>
          {[["8px", "w-2"], ["16px", "w-4"], ["24px", "w-6"], ["32px", "w-8"]].map(([step, width]) => <div key={step} className="flex items-center gap-3"><span className="w-12 text-caption text-muted tabular-nums">{step}</span><span className={`h-2 rounded-pill bg-primary ${width}`} /></div>)}
        </div>
        <div className="flowt-section rounded-card border border-line bg-canvas p-4">
          <h3 className="text-title font-title">Tinggi baris</h3>
          <div className="grid divide-y divide-line rounded-control border border-line bg-surface">
          {[["56px", "min-h-control-lg"], ["64px", "min-h-16"]].map(([height, rowHeight]) => <div key={height} className={`flex items-center justify-between px-3 ${rowHeight}`}><span>Baris transaksi</span><Money amountMinor={expense} size="body-sm" /></div>)}
          </div>
        </div>
      </div>
      <div className="flowt-section rounded-card border border-line bg-surface p-4">
        <h3 className="text-title font-title">Gerak yang merespons</h3>
        <p className="text-body-sm text-muted">Tekan tombol atau baris. Gerak berhenti saat perangkat memilih pengurangan animasi.</p>
        <div className="flex flex-wrap gap-3"><Button>Tekan untuk mencoba</Button><ListRow title="Baris interaktif" subtitle="Respons tekan 80ms" leading={icon(Receipt)} onClick={() => toast.message("Baris dipilih")} /></div>
      </div>
    </Section>

    <AddAccountSpecimen institutions={institutions}/>
    <AddTransactionSpecimen accounts={data.accounts as Account[]} categories={data.categories as Category[]} today={today}/>
  </div>;
}

function ToggleBalances() {
  const hidden = useUiStore((state) => state.balancesHidden);
  const toggle = useUiStore((state) => state.toggleBalancesHidden);
  return <Button variant="outline" onClick={toggle}>{hidden ? "Tampilkan saldo" : "Sembunyikan saldo"}</Button>;
}
