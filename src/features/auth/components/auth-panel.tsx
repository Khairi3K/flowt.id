
import { localizedText } from "@/i18n/inline";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";

export function AuthPanel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main id="main-content" className="bg-canvas grid min-h-dvh place-items-center px-4 py-8 sm:px-6">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:outline-2 focus:outline-focus">{localizedText("Lewati ke formulir" )}</a>
      <section className="mx-auto grid w-full max-w-md gap-5">
        <Link href="/onboarding" aria-label={localizedText("Flowt, kembali ke pengenalan")} className="justify-self-center inline-flex min-h-control-sm items-center">
          <Logo className="h-7 w-auto" alt="Flowt" />
        </Link>
        <div className="rounded-panel border-line bg-surface shadow-card grid gap-5 border p-5 sm:p-7">
          <header className="grid gap-2">
            <h1 className="text-h1 font-h1 text-ink text-pretty">{title}</h1>
            <p className="text-body-sm text-muted">{description}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}
