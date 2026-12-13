"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { useRepositoryData } from "@/data/repositories/hooks";
import { accountBalance } from "@/domain/balances";
import { Money } from "@/components/patterns/money";
import { InstitutionLogo } from "@/components/patterns/institution-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

export function AccountsDashboard() {
  const query = useRepositoryData();
  if (query.isPending) {
    return <div className="flowt-page flowt-page--wide" role="status" aria-label={t("accountsLoading")}><Skeleton className="h-12 w-48" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>;
  }
  if (query.isError || !query.data) {
    return <section role="alert" className="mx-auto grid max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2 text-ink">{t("accountsLoadError")}</h1><Button onClick={() => void query.refetch()}>{t("commonRetry")}</Button></Card></section>;
  }
  const { accounts, transactions } = query.data;
  return (
    <main className="flowt-page flowt-page--wide">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2"><Button asChild variant="ghost" size="sm" className="shrink-0 px-2"><Link href="/home" aria-label={t("transactionBackHome")}><ArrowLeft aria-hidden="true" /></Link></Button><h1 className="text-h1 font-h1 text-ink">{t("accountsTitle")}</h1></div>
        <Button asChild leftIcon={<Plus aria-hidden="true" />}><Link href="/accounts/new">{t("accountAdd")}</Link></Button>
      </header>
      {accounts.length === 0 ? (
        <Card className="grid justify-items-center gap-3 py-10 text-center"><h2 className="text-h2 font-h2 text-ink">{t("accountEmptyTitle")}</h2><p className="text-body-sm text-muted">{t("accountEmptyDescription")}</p><Button asChild><Link href="/accounts/new">{t("accountAdd")}</Link></Button></Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {accounts.map((account) => (
            <li key={account.id}>
              <Link href={`/accounts/${account.id}`} className="border-line bg-surface hover:bg-canvas focus-visible:outline-focus flex min-h-24 items-center gap-4 rounded-card border p-4 focus-visible:outline-2">
                <InstitutionLogo institutionId={account.institutionId} name={account.name} monogram={account.institutionId === "other" ? account.name.slice(0, 2) : account.institutionId.slice(0, 2)} alt="" />
                <span className="min-w-0 flex-1"><span className="text-title font-title text-ink block truncate">{account.name}</span><span className="text-caption text-muted block">{accountType(account.type)} · {account.currency}</span><Money amountMinor={accountBalance(account, transactions)} currency={account.currency} size="title" className="mt-1 block" /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export function accountType(type: string) {
  const keys: Record<string, Parameters<typeof translate>[1]> = { bank: "accountTypeBank", ewallet: "accountTypeWallet", cash: "accountTypeCash", investment: "accountTypeInvestment", credit: "accountTypeCredit", other: "accountTypeOther" };
  return translate("id", keys[type] ?? "accountTypeOther");
}
