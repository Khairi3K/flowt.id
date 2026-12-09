"use client";

import { useState } from "react";
import { Filter, X } from "lucide-react";
import type { Account, Category, TransactionType } from "@/domain/types";
import type { TransactionFilters } from "@/domain/transaction-list";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { SelectField } from "@/components/ui/select-field";

const types: { value: TransactionType | ""; label: string }[] = [
  { value: "", label: "Semua" }, { value: "expense", label: "Pengeluaran" }, { value: "income", label: "Pemasukan" }, { value: "transfer", label: "Transfer" },
];
export function TransactionTypeChips({ filters, onApply }: { filters: TransactionFilters; onApply: (filters: TransactionFilters) => void }) {
  function selectType(value: TransactionType | "") {
    const next = { ...filters };
    if (value) next.type = value;
    else delete next.type;
    onApply(next);
  }
  return <div role="group" aria-label="Filter jenis transaksi" className="flex snap-x gap-2 overflow-x-auto">
    {types.map((item) => <Chip key={item.value || "all"} selected={(filters.type ?? "") === item.value} onClick={() => selectType(item.value)}>{item.label}</Chip>)}
  </div>;
}
export function TransactionFiltersBar({ filters, accounts, categories, onApply, onReset }: { filters: TransactionFilters; accounts: readonly Account[]; categories: readonly Category[]; onApply: (filters: TransactionFilters) => void; onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TransactionFilters>(filters);
  const accountName = (id?: string) => accounts.find((item) => item.id === id)?.name ?? id;
  const categoryName = (id?: string) => categories.find((item) => item.id === id)?.name ?? id;
  const chips = [
    filters.type && { key: "type", label: types.find((item) => item.value === filters.type)?.label },
    filters.account && { key: "account", label: accountName(filters.account) },
    filters.accounts && { key: "accounts", label: "Akun lain" },
    filters.category && { key: "category", label: categoryName(filters.category) },
    filters.categories && { key: "categories", label: "Kategori lain" },
    filters.merchant && { key: "merchant", label: filters.merchant === "__empty__" ? "Tanpa merchant" : filters.merchant },
    filters.merchants && { key: "merchants", label: "Merchant lain" },
    filters.from && { key: "from", label: `Dari ${filters.from}` },
    filters.to && { key: "to", label: `Sampai ${filters.to}` },
  ].filter((item): item is { key: string; label: string } => Boolean(item));
  function remove(key: string) {
    const next = { ...filters };
    delete next[key as keyof TransactionFilters];
    onApply(next);
  }
  function change<K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K] | "") {
    setDraft((current) => ({ ...current, [key]: value || undefined }));
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <IconButton label={`Filter transaksi${chips.length ? `, ${chips.length} aktif` : ""}`} onClick={() => { setDraft(filters); setOpen(true); }}><Filter aria-hidden="true" /></IconButton>
      {chips.length > 0 && <div className="flex min-w-0 flex-wrap items-center gap-2" aria-label="Filter aktif">{chips.filter((chip) => chip.key !== "type").map((chip) => <span key={chip.key} className="inline-flex items-center gap-1"><Chip>{chip.label}</Chip><IconButton label={`Hapus filter ${chip.label}`} onClick={() => remove(chip.key)} className="size-11"><X size={16} aria-hidden="true" /></IconButton></span>)}{chips.some((chip) => chip.key !== "type") && <button type="button" className="min-h-11 px-2 text-body-sm text-primary underline" onClick={onReset}>Reset semua</button>}</div>}
      <ResponsiveDialog open={open} onOpenChange={setOpen} title="Filter transaksi" description="Pilih satu atau beberapa filter untuk daftar ini.">
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); onApply(draft); setOpen(false); }}>
          <SelectField label="Jenis transaksi" value={draft.type ?? ""} onChange={(event) => change("type", event.target.value as TransactionFilters["type"] | "")}>
            {types.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </SelectField>
          <SelectField label="Akun" value={draft.account ?? ""} onChange={(event) => change("account", event.target.value)}><option value="">Semua akun</option>{accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</SelectField>
          <SelectField label="Kategori" value={draft.category ?? ""} onChange={(event) => change("category", event.target.value)}><option value="">Semua kategori</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</SelectField>
          <div className="grid grid-cols-2 gap-3"><Input label="Dari tanggal" type="date" value={draft.from ?? ""} onChange={(event) => change("from", event.target.value)} /><Input label="Sampai tanggal" type="date" value={draft.to ?? ""} onChange={(event) => change("to", event.target.value)} /></div>
          {draft.from && draft.to && draft.from > draft.to && <p role="alert" className="text-body-sm text-danger">Tanggal akhir harus setelah tanggal awal.</p>}
          <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={() => { setDraft({}); onReset(); setOpen(false); }}>Reset</Button><Button type="submit" disabled={Boolean(draft.from && draft.to && draft.from > draft.to)}>Terapkan filter</Button></div>
        </form>
      </ResponsiveDialog>
    </div>
  );
}
