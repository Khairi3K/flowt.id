
import { localizedText } from "@/i18n/inline";import Link from "next/link";
import { institutions } from "@/data/seed/institutions";
import { AccountForm } from "@/features/accounts/components/account-form";

export default async function NewAccountPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const { returnTo } = await searchParams;
  const returnHref = ["/accounts", "/home", "/add"].includes(returnTo ?? "") ? returnTo! : "/accounts";
  return (
    <main className="mx-auto grid w-full max-w-2xl gap-4 px-4 pb-8 pt-3 sm:px-6">
      <header className="flex items-center justify-between gap-3"><Link href={returnHref} className="inline-flex min-h-11 items-center rounded-row px-2 text-primary focus-visible:outline-focus focus-visible:outline-2">{localizedText("Kembali" )}</Link><h1 className="text-title font-title text-ink">{localizedText("Tambah akun" )}</h1><span aria-hidden="true" className="size-11" /></header>
      <section className="rounded-panel bg-surface p-4 shadow-card sm:p-6"><AccountForm institutions={institutions} returnHref={returnHref} /></section>
    </main>
  );
}
