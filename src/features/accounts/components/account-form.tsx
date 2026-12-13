"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { AccountFormValues, accountFormSchema } from "@/domain/schemas";
import type { Account } from "@/domain/types";
import { useSaveAccount } from "@/data/repositories/hooks";
import { AmountInput } from "@/components/patterns/amount-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import Link from "next/link";
import { useRepositoryData } from "@/data/repositories/hooks";
import { canUsePlanFeature, planLimit } from "@/domain/plan";
import { translate } from "@/i18n/use-t";
import { InstitutionLogo } from "@/components/patterns/institution-logo";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

const accountTypes = [
  ["bank", "Bank"],
  ["ewallet", "E-wallet"],
  ["cash", "Tunai"],
  ["investment", "Investasi"],
  ["credit", "Kartu kredit"],
  ["other", "Lainnya"],
] as const;
const currencies = ["IDR", "USD", "SGD", "MYR"] as const;
const colors = [
  ["blue", "Biru"],
  ["navy", "Navy"],
  ["green", "Hijau"],
  ["cyan", "Sian"],
  ["gray", "Abu-abu"],
] as const;
const colorClasses: Record<AccountFormValues["color"], string> = {
  blue: "bg-primary",
  navy: "bg-premium-bg",
  green: "bg-success",
  cyan: "bg-accent",
  gray: "bg-muted",
};

interface AccountFormProps {
  institutions: readonly { id: string; name: string; monogram: string }[];
  initial?: Account;
  returnHref?: string;
  currencyLocked?: boolean;
  onSaved?: () => void;
}

export function AccountForm({
  institutions,
  initial,
  returnHref = "/accounts",
  currencyLocked = false,
  onSaved,
}: AccountFormProps) {
  const router = useRouter();
  const saveAccount = useSaveAccount();
  const dataQuery = useRepositoryData();
  const accountLimitReached = !initial && Boolean(dataQuery.data) && !canUsePlanFeature(dataQuery.data?.profile.plan, "accounts", dataQuery.data?.accounts.length ?? 0);
  const form = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    mode: "onChange",
    defaultValues: {
      name: initial?.name ?? "",
      institutionId: initial?.institutionId ?? "other",
      type: initial?.type ?? "bank",
      currency: initial?.currency ?? "IDR",
      openingBalanceMinor: initial?.openingBalanceMinor ?? 0,
      color: (initial?.color as AccountFormValues["color"] | undefined) ?? "blue",
    },
  });
  const currency = useWatch({ control: form.control, name: "currency" });
  const institutionId = useWatch({ control: form.control, name: "institutionId" });
  const name = useWatch({ control: form.control, name: "name" });
  const color = useWatch({ control: form.control, name: "color" });
  const institution = institutions.find((item) => item.id === institutionId);
  const monogram = institution?.monogram
    || name.trim().slice(0, 2).toUpperCase()
    || "FL";

  async function onSubmit(values: AccountFormValues) {
    if (accountLimitReached) return;
    try {
      await saveAccount.mutateAsync({
        ...values,
        id: initial?.id ?? crypto.randomUUID(),
      });
      toast.success(initial ? "Perubahan akun disimpan." : "Akun berhasil ditambahkan.");
      if (onSaved) onSaved();
      else router.replace(returnHref);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Akun belum bisa disimpan.");
    }
  }

  if (accountLimitReached) return <div role="status" className="grid gap-3"><p className="text-body-sm text-muted">Paket Gratis mencakup hingga {planLimit(dataQuery.data?.profile.plan, "accounts")} akun. Akun yang sudah ada tetap bisa digunakan.</p><Link href="/premium?from=accounts" className="min-h-11 text-primary underline">Lihat Premium</Link></div>;
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5" noValidate>
      <div className="flex items-center gap-3 rounded-card bg-canvas p-4">
        <span aria-hidden="true" className={`grid size-12 place-items-center rounded-full ${colorClasses[color]} text-on-primary text-body-sm font-title`}>
          <InstitutionLogo institutionId={institutionId} name={institution?.name ?? name} monogram={monogram || "FL"} alt="" size="sm" />
        </span>
        <div className="min-w-0">
          <p className="text-body-sm font-title text-ink truncate">{name || "Nama akun"}</p>
          <p className="text-caption text-muted">{t("accountInstitutionIdentity")}</p>
        </div>
      </div>

      <Input
        label="Nama akun"
        placeholder="Contoh: Tabungan utama"
        autoComplete="off"
        error={form.formState.errors.name?.message}
        {...form.register("name")}
      />
      <SelectField label="Institusi" defaultValue={form.getValues("institutionId")} error={form.formState.errors.institutionId?.message} {...form.register("institutionId")}>
        {institutions.map((institution) => <option key={institution.id} value={institution.id}>{institution.name}</option>)}
      </SelectField>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Jenis akun" defaultValue={form.getValues("type")} error={form.formState.errors.type?.message} {...form.register("type")}>
          {accountTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectField>
        <SelectField label="Mata uang" disabled={currencyLocked} defaultValue={form.getValues("currency")} error={form.formState.errors.currency?.message} {...form.register("currency")}>
          {currencies.map((value) => <option key={value} value={value}>{value}</option>)}
        </SelectField>
      </div>
      <Controller
        control={form.control}
        name="openingBalanceMinor"
        render={({ field }) => (
          <div>
            <AmountInput
              label="Saldo awal"
              currency={currency}
              valueMinor={field.value}
              onValueChange={field.onChange}
              allowNegative
              error={form.formState.errors.openingBalanceMinor?.message}
            />
          </div>
        )}
      />
      <SelectField label="Warna monogram" defaultValue={form.getValues("color")} error={form.formState.errors.color?.message} {...form.register("color")}>
        {colors.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </SelectField>
      {currencyLocked && <p className="text-caption text-muted">Mata uang dikunci karena akun ini sudah memiliki transaksi.</p>}
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={() => onSaved ? onSaved() : router.replace(returnHref)}>Batal</Button>
        <Button type="submit" loading={saveAccount.isPending} disabled={!form.formState.isValid}>Simpan akun</Button>
      </div>
    </form>
  );
}
