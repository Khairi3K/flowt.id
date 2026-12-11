"use client";
import { useMemo, useState } from "react";
import { Landmark, Utensils } from "lucide-react";
import type { Account, Category } from "@/domain/types";
import type { Institution } from "@/data/seed/institutions";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { FieldTrigger } from "@/components/ui/field-trigger";
import { Input } from "@/components/ui/input";
import { ListRow } from "@/components/patterns/list-row";
import { PageHeader } from "@/components/patterns/page-header";
import { SearchField } from "@/components/patterns/search-field";
import { AmountInput } from "@/components/patterns/amount-input";
import { DateStepper } from "@/components/patterns/date-stepper";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { Chip } from "@/components/ui/chip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const filters = [
  { value: "all", label: "Semua" },
  { value: "bank", label: "Bank" },
  { value: "ewallet", label: "E-Wallet" },
  { value: "investment", label: "Investasi" },
  { value: "other", label: "Lainnya" },
];

export function AddAccountSpecimen({ institutions }: { institutions: Institution[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const visible = useMemo(
    () => institutions.filter((institution) => {
      const matchesSearch = `${institution.name} ${institution.currency}`.toLowerCase().includes(search.toLowerCase());
      return matchesSearch && (filter === "all" || (filter === "ewallet" ? ["gopay", "ovo", "dana", "shopeepay", "linkaja"].includes(institution.id) : institution.id === filter || institution.name.toLowerCase().includes(filter)));
    }).slice(0, 4),
    [filter, institutions, search],
  );
  return <section data-gallery-section="specimen-add-account" className="-mx-4 overflow-hidden border-y border-line bg-surface sm:mx-0 sm:rounded-card sm:border">
    <PageHeader variant="back" title="Tambah akun" backHref="/home" />
    <div className="grid gap-4 p-4 sm:p-6">
      <SearchField value={search} onValueChange={setSearch} />
      <ChipGroup label="Jenis akun" options={filters} value={filter} onValueChange={(value) => setFilter(typeof value === "string" ? value : "all")} />
      <div><h3 className="mb-2 text-title font-title text-ink">Rekomendasi</h3><div role="list" aria-label="Institusi rekomendasi" className="grid">{visible.map((institution) => <div role="listitem" key={institution.id}><ListRow title={institution.name} subtitle={institution.currency} leading={<Avatar variant="monogram" fallback={institution.monogram} alt={institution.name} />} trailing={<Landmark className="size-icon-sm text-muted" aria-hidden="true" />} onClick={() => undefined} /></div>)}</div></div>
      <Button variant="outline" fullWidth>Tambah akun lainnya</Button>
    </div>
  </section>;
}

export function AddTransactionSpecimen({ accounts, categories, today }: { accounts: Account[]; categories: Category[]; today: string }) {
  const [amountMinor, setAmountMinor] = useState(0);
  const [date, setDate] = useState(today);
  const [category, setCategory] = useState(categories.find((item) => item.id === "exp-dining") ?? categories[0]!);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const account = accounts.find((item) => item.id === accountId) ?? accounts[0];
  return <section data-gallery-section="specimen-add-transaction" className="-mx-4 overflow-hidden border-y border-line bg-surface sm:mx-0 sm:rounded-card sm:border">
    <PageHeader variant="tabs" title="Tambah transaksi" tabs={[{ value: "manual", label: "Manual" }, { value: "assistant", label: "Flowt AI" }, { value: "upload", label: "Upload" }]} tabValue="manual" onTabChange={() => undefined} />
    <div className="grid gap-4 p-4 sm:p-6">
      <Tabs defaultValue="expense"><TabsList variant="underline" className="w-full"><TabsTrigger value="expense">Keluar</TabsTrigger><TabsTrigger value="income">Masuk</TabsTrigger><TabsTrigger value="transfer">Transfer</TabsTrigger><TabsTrigger value="bill">Tagihan</TabsTrigger></TabsList><TabsContent value="expense"><span className="sr-only">Pengeluaran</span></TabsContent></Tabs>
      <DateStepper date={date} onDateChange={setDate} />
      <AmountInput valueMinor={amountMinor} onValueChange={setAmountMinor} />
      <div className="grid gap-2"><FieldTrigger label="Akun" value={`${account?.name ?? "Akun"} (${account?.currency ?? "IDR"})`} icon={<Avatar variant="monogram" fallback={account?.institutionId ?? "FL"} size="sm" />} onClick={() => { const index = accounts.findIndex((item) => item.id === account?.id); setAccountId(accounts[(index + 1) % accounts.length]?.id ?? ""); }} /><div className="flex"><Chip variant="add-account" onClick={() => undefined}>Tambah akun</Chip></div></div>
      <FieldTrigger label="Kategori" value={category?.name} icon={<CategoryIcon category={category ?? categories[0]!} size="sm" />} onClick={() => { const next = categories[(categories.indexOf(category!) + 1) % categories.length]; if (next) setCategory(next); }} />
      <Input label="Merchant" name="merchant" autoComplete="off" placeholder="Contoh: toko atau merchant" startIcon={<Landmark className="size-icon-md" />} />
      <Input label="Catatan" name="note" autoComplete="off" placeholder="Catatan (opsional)" startIcon={<Utensils className="size-icon-md" />} />
      <Button fullWidth>Tambah transaksi</Button>
    </div>
  </section>;
}
