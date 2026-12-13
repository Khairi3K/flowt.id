"use client";
import { localizedText } from "@/i18n/inline";

import { useEffect } from "react";
import { useSharedView } from "@/data/repositories/hooks";
import { Card } from "@/components/ui/card";
import { convertToIdr, formatMoney } from "@/lib/money";
import { accountBalance } from "@/domain/balances";
import { formatLocalDate } from "@/lib/dates";

export function SharedPreview({ token }: { token: string }) {
  useEffect(() => {
    document.title = "Tampilan bersama | Flowt";
  }, []);
  const query = useSharedView(token);
  const shared = query.data;
  if (query.isLoading) return <main className="flowt-page"><h1 className="text-h1 font-h1">{localizedText("Memuat tampilan bersama" )}</h1></main>;
  if (!shared) return <main className="flowt-page"><h1 className="text-h1 font-h1">{localizedText("Tautan tidak tersedia" )}</h1><p className="text-body-sm text-muted">{localizedText("Tautan sudah dicabut, kedaluwarsa, atau tidak ditemukan." )}</p></main>;
  const total = shared.accounts.reduce((sum, account) => {
    const balance = accountBalance(account, shared.transactions);
    const rate = shared.rates.find((item) => item.currency === account.currency)?.idrPerUnit ?? 1;
    return sum + convertToIdr(balance, account.currency, rate);
  }, 0);
  return <main className="flowt-page grid gap-4"><header><h1 className="text-h1 font-h1">{localizedText("Ringkasan bersama" )}</h1><p className="text-body-sm text-muted">{localizedText("Tampilan baca-saja" )}</p></header>{shared.rates.length > 0 && <Card><p className="text-caption text-muted">{localizedText("Saldo akun yang dibagikan · IDR" )}</p><p className="text-title font-title tabular-nums">{formatMoney(total, "IDR")}</p></Card>}<section aria-label={localizedText("Akun yang dibagikan")} className="grid gap-3">{shared.accounts.map((account) => <Card key={account.id}><h2 className="font-title">{account.name}</h2><p className="text-caption text-muted">{account.type}</p></Card>)}</section><section aria-label={localizedText("Transaksi yang dibagikan")} className="grid gap-2"><h2 className="text-h2 font-h2">{localizedText("Transaksi" )}</h2>{shared.transactions.map((item) => <Card key={item.id}><p>{item.categoryId ? shared.categories.find((category) => category.id === item.categoryId)?.name ?? localizedText("Lainnya") : localizedText("Transaksi")}</p><p className="text-caption text-muted">{formatLocalDate(item.date)}</p><p className="tabular-nums">{formatMoney(item.amountMinor, item.currency)}</p></Card>)}</section></main>;
}
