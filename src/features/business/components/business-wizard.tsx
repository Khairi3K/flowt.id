"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, CircleHelp } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCreateBusiness } from "@/data/repositories/business-hooks";
import { businessEntitySchema, businessIndustrySchema, businessProfileSchema, type BusinessProfile } from "@/domain/business/types";
import { parseMoneyInput } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

const steps = ["stepOne", "stepTwo", "stepThree", "stepFour", "stepFive"] as const;
const entities: BusinessProfile["entity"][] = ["perorangan", "UD", "CV", "PT", "lainnya"];
const industries: BusinessProfile["industry"][] = ["dagang", "jasa", "fnb", "produksi", "freelancer", "lainnya"];
const emptyProfile: BusinessProfile = {
  name: "", entity: "perorangan", industry: "freelancer", isPkp: "unknown",
  fiscalYearStartMonth: 1, mode: "simple", invoicePrefix: "INV", defaultPaymentDays: 14,
};

const labels: Record<string, { id: string; en: string }> = {
  perorangan: { id: "Perorangan", en: "Sole proprietor" }, UD: { id: "UD", en: "Sole proprietorship" },
  CV: { id: "CV", en: "Limited partnership" }, PT: { id: "PT", en: "Limited company" }, lainnya: { id: "Lainnya", en: "Other" },
  dagang: { id: "Dagang", en: "Retail / trading" }, jasa: { id: "Jasa", en: "Services" }, fnb: { id: "Makanan & minuman", en: "Food & beverage" },
  produksi: { id: "Produksi", en: "Production" }, freelancer: { id: "Freelancer", en: "Freelancer" },
};

function labelFor(locale: "id" | "en", value: string): string {
  const label = labels[value];
  return label?.[locale] ?? value;
}

export function BusinessWizard() {
  const locale = useLocale();
  const router = useRouter();
  const createBusiness = useCreateBusiness();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<BusinessProfile>(emptyProfile);
  const [cashInput, setCashInput] = useState("");
  const [chartTemplate, setChartTemplate] = useState<"industry" | "standard">("industry");
  const [error, setError] = useState("");
  const cashMinor = cashInput ? parseMoneyInput(cashInput, "IDR") : 0;

  function next() {
    setError("");
    if (step === 0 && !profile.name.trim()) {
      setError(t(locale, "requiredName"));
      document.getElementById("business-name")?.focus();
      return;
    }
    if (step === 3 && cashMinor === null) {
      setError(locale === "id" ? "Masukkan saldo sebagai rupiah bulat." : "Enter the balance in whole rupiah.");
      return;
    }
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  async function submit() {
    setError("");
    const parsed = businessProfileSchema.safeParse(profile);
    if (!parsed.success) {
      setError(t(locale, "requiredName"));
      setStep(0);
      document.getElementById("business-name")?.focus();
      return;
    }
    try {
      const workspace = await createBusiness.mutateAsync({ profile: parsed.data, openingBalanceMinor: cashMinor ?? 0, template: chartTemplate });
      router.push(`/biz/${workspace.id}`);
    } catch {
      setError(locale === "id" ? "Ruang kerja belum dapat dibuat. Coba lagi." : "Could not create the workspace. Try again.");
    }
  }

  return (
    <main id="main-content" className="mx-auto grid min-h-dvh w-full max-w-2xl content-start gap-6 px-4 pb-10 pt-8 sm:px-6">
      <header className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-card bg-primary text-on-primary" aria-hidden="true"><BriefcaseBusiness className="size-icon-md" /></span>
        <div><p className="text-body-sm text-muted">{t(locale, "brand")}</p><h1 className="text-h1 font-h1 text-ink">{t(locale, "wizardTitle")}</h1></div>
      </header>
      <p className="text-body text-muted">{t(locale, "wizardIntro")}</p>
      <ol aria-label={locale === "id" ? "Langkah pembuatan usaha" : "Business setup steps"} className="grid grid-cols-5 gap-2">
        {steps.map((key, index) => <li key={key} aria-current={step === index ? "step" : undefined} className={`min-w-0 border-t-2 pt-2 text-caption ${index <= step ? "border-primary text-ink" : "border-line text-muted"}`}><span className="block truncate">{t(locale, key)}</span></li>)}
      </ol>
      <Card className="grid gap-5" aria-live="polite">
        {step === 0 && <>
          <Input id="business-name" label={t(locale, "businessName")} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} maxLength={100} autoComplete="organization" />
          <label className="grid gap-2 text-body-sm font-title text-ink">{t(locale, "entity")}
            <select className="min-h-control-md rounded-control border border-border-input bg-surface px-3 text-body text-ink focus-visible:outline-2 focus-visible:outline-focus" value={profile.entity} onChange={(event) => { const value = businessEntitySchema.parse(event.target.value); setProfile({ ...profile, entity: value }); }}>
              {entities.map((value) => <option key={value} value={value}>{labelFor(locale, value)}</option>)}
            </select>
          </label>
        </>}
        {step === 1 && <fieldset className="grid gap-3"><legend className="text-body-sm font-title text-ink">{t(locale, "industry")}</legend>{industries.map((value) => <label key={value} className="flex min-h-control-md items-center gap-3 rounded-row border border-line px-3"><input type="radio" name="industry" value={value} checked={profile.industry === value} onChange={() => setProfile({ ...profile, industry: businessIndustrySchema.parse(value) })} />{labelFor(locale, value)}</label>)}</fieldset>}
        {step === 2 && <fieldset className="grid gap-3"><legend className="text-body-sm font-title text-ink">{t(locale, "pkp")}</legend>{([true, false, "unknown"] as const).map((value) => <label key={String(value)} className="flex min-h-control-md items-center gap-3 rounded-row border border-line px-3"><input type="radio" name="pkp" checked={profile.isPkp === value} onChange={() => setProfile({ ...profile, isPkp: value })} />{value === true ? t(locale, "yes") : value === false ? t(locale, "no") : t(locale, "unknown")}</label>)}<p className="flex gap-2 text-body-sm text-muted"><CircleHelp className="mt-0.5 size-icon-sm shrink-0" aria-hidden="true" />{t(locale, "estimate")}</p></fieldset>}
        {step === 3 && <>
          <fieldset className="grid gap-3"><legend className="text-body-sm font-title text-ink">{t(locale, "mode")}</legend>{(["simple", "accounting"] as const).map((value) => <label key={value} className="flex min-h-control-md items-center gap-3 rounded-row border border-line px-3"><input type="radio" name="mode" checked={profile.mode === value} onChange={() => setProfile({ ...profile, mode: value })} />{value === "simple" ? t(locale, "simpleMode") : t(locale, "accountingMode")}</label>)}</fieldset>
          <Input label={t(locale, "startingCash")} inputMode="numeric" value={cashInput} onChange={(event) => setCashInput(event.target.value)} placeholder={locale === "id" ? "Contoh: 1.000.000" : "Example: 1,000,000"} />
        </>}
        {step === 4 && <>
          <h2 className="text-h2 font-h2 text-ink">{t(locale, "profileSummary")}</h2>
          <dl className="grid gap-3 text-body-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, "businessName")}</dt><dd className="text-right font-title">{profile.name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, "entity")}</dt><dd>{labelFor(locale, profile.entity)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, "industry")}</dt><dd>{labelFor(locale, profile.industry)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, "mode")}</dt><dd>{profile.mode === "simple" ? t(locale, "simpleMode") : t(locale, "accountingMode")}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t(locale, "startingCash")}</dt><dd>{new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(cashMinor ?? 0)}</dd></div>
          </dl>
          <fieldset className="grid gap-3"><legend className="text-body-sm font-title">{t(locale, "template")}</legend><label className="flex min-h-control-md items-center gap-3 rounded-row border border-line px-3"><input type="radio" name="chart-template" checked={chartTemplate === "industry"} onChange={() => setChartTemplate("industry")} />{t(locale, "templateIndustry")} · {labelFor(locale, profile.industry)}</label><label className="flex min-h-control-md items-center gap-3 rounded-row border border-line px-3"><input type="radio" name="chart-template" checked={chartTemplate === "standard"} onChange={() => setChartTemplate("standard")} />{t(locale, "templateStandard")}</label></fieldset>
          <p className="text-body-sm text-muted">{t(locale, "estimate")}</p>
        </>}
        {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-4">
          <Button variant="outline" disabled={step === 0 || createBusiness.isPending} leftIcon={<ArrowLeft aria-hidden="true" className="size-icon-sm" />} onClick={() => { setError(""); setStep((current) => Math.max(0, current - 1)); }}>{t(locale, "back")}</Button>
          {step < steps.length - 1 ? <Button rightIcon={<ArrowRight aria-hidden="true" className="size-icon-sm" />} onClick={next}>{t(locale, "continue")}</Button> : <Button loading={createBusiness.isPending} leftIcon={<Check aria-hidden="true" className="size-icon-sm" />} onClick={submit}>{t(locale, "create")}</Button>}
        </div>
      </Card>
    </main>
  );
}
