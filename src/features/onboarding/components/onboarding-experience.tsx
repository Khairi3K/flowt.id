"use client";
import { localizedText } from "@/i18n/inline";

import { useState } from "react";
import Link from "next/link";
import { translate } from "@/i18n/use-t";
import { Button } from "@/components/ui/button";
import { useCompleteOnboarding } from "@/features/auth/hooks";
import { OnboardingIllustration } from "./onboarding-illustration";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
const slides = [
  { title: "onboardingOneTitle", body: "onboardingOneBody" },
  { title: "onboardingTwoTitle", body: "onboardingTwoBody" },
  { title: "onboardingThreeTitle", body: "onboardingThreeBody" },
  { title: "onboardingFourTitle", body: "onboardingFourBody" },
] as const;

export function OnboardingExperience() {
  const [step, setStep] = useState(0);
  const [nextPath, setNextPath] = useState<string | null>(null);
  const complete = useCompleteOnboarding();
  const isLastStep = step === slides.length - 1;

  function finish(path: string) {
    setNextPath(path);
    complete.mutate(path);
  }

  return (
    <main id="main-content" className="bg-canvas grid min-h-dvh w-full min-w-0 place-items-center sm:p-6 lg:p-8">
      <section className="onboarding-panel bg-surface flex min-h-dvh w-full min-w-0 flex-col px-5 pt-5 safe-top-padding safe-bottom-padding sm:rounded-panel sm:border sm:border-line sm:p-7 sm:shadow-card">
        <header className="flex min-h-control-md items-center justify-between">
          <Link href="/" aria-label="Flowt" className="text-primary text-title font-title inline-flex min-h-control-sm items-center"><span translate="no">flowt.id</span></Link>
          {!isLastStep && <Button variant="ghost" size="sm" onClick={() => finish("/masuk")} loading={complete.isPending}>{t("onboardingSkip")}</Button>}
          {isLastStep && <span className="min-w-16" aria-hidden="true" />}
        </header>

        <div className="flex flex-1 flex-col justify-center gap-4 py-4">
          <div className="w-full min-w-0 overflow-hidden" aria-live="polite" aria-atomic="true">
            <div className="onboarding-track flex transition-transform duration-base ease-flowt motion-reduce:transition-none" style={{ transform: `translateX(-${step * 25}%)` }}>
              {slides.map((slide, index) => (
                <article key={slide.title} aria-hidden={index !== step} className="grid w-1/4 shrink-0 content-center justify-items-center gap-3 px-1 text-center">
                  <OnboardingIllustration step={index + 1} />
                  <h1 className="text-h1 font-h1 text-ink text-balance">{t(slide.title)}</h1>
                  <p className="text-body-sm text-muted mx-auto max-w-sm text-pretty">{t(slide.body)}</p>
                </article>
              ))}
            </div>
          </div>

          <ol aria-label={localizedText("Langkah pengenalan")} className="flex min-h-control-sm items-center justify-center gap-2">
            {slides.map((slide, index) => <li key={slide.title} aria-current={step === index ? "step" : undefined}><span aria-hidden="true" className={`block h-2 rounded-pill transition-[width,background-color] duration-fast ${step === index ? "bg-primary w-10" : "bg-line w-2.5"}`} /><span className="sr-only">{localizedText("Langkah " )}{index + 1}{step === index ? ", aktif" : ""}</span></li>)}
          </ol>
        </div>

        <footer className="grid gap-3 pt-2">
          {complete.error && <p role="alert" className="text-body-sm text-danger text-center">{localizedText("Tidak bisa menyimpan langkah ini. Coba lagi." )}</p>}
          {isLastStep ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button size="lg" loading={complete.isPending && nextPath === "/daftar"} disabled={complete.isPending} onClick={() => finish("/daftar")}>{t("onboardingRegister")}</Button>
              <Button size="lg" variant="outline" loading={complete.isPending && nextPath === "/masuk"} disabled={complete.isPending} onClick={() => finish("/masuk")}>{t("onboardingSignIn")}</Button>
            </div>
          ) : (
            <Button size="lg" onClick={() => setStep((current) => Math.min(current + 1, slides.length - 1))} fullWidth>{t("onboardingNext")}</Button>
          )}
        </footer>
      </section>
    </main>
  );
}
