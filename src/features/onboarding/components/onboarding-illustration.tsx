"use client";
import { localizedText } from "@/i18n/inline";
import { Robot } from "@/components/illustrations/robot";

export function OnboardingIllustration({ step }: { step: number }) {
  const labels = [localizedText("Catat transaksi"), localizedText("Saldo tiap akun"), localizedText("Rencana budget"), localizedText("Percakapan dengan Flowt AI")];
  if (step === 4) return <div role="img" aria-label={labels[step - 1]} className="grid size-56 place-items-center rounded-full bg-surface-tint"><Robot variant="bust" size={200} /></div>;
  return (
    <svg viewBox="0 0 320 224" role="img" aria-label={labels[step - 1]} className="mx-auto h-auto max-h-56 w-full max-w-sm">
      <circle cx="160" cy="112" r="96" fill="var(--color-surface-tint)" />
      <circle cx="53" cy="51" r="7" fill="var(--color-accent)" />
      <circle cx="270" cy="165" r="5" fill="var(--color-accent)" />
      {step === 1 && <g>
        <rect x="78" y="32" width="164" height="170" rx="18" fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth="2" />
        <rect x="98" y="54" width="40" height="40" rx="12" fill="var(--color-category-food)" />
        <path d="M111 65v18m6-18v18m-9-12h12m-9 12v7m18-25v25" stroke="var(--color-category-food-ink)" strokeWidth="3" strokeLinecap="round" />
        <rect x="150" y="59" width="68" height="8" rx="4" fill="var(--color-ink)" />
        <rect x="150" y="75" width="48" height="7" rx="3.5" fill="var(--color-line)" />
        <path d="m194 125 12 12 22-25" fill="none" stroke="var(--color-success)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="98" y="151" width="124" height="30" rx="10" fill="var(--color-surface-tint)" />
        <circle cx="113" cy="166" r="7" fill="var(--color-primary)" />
        <rect x="128" y="162" width="76" height="7" rx="3.5" fill="var(--color-primary)" />
      </g>}
      {step === 2 && <g>
        <rect x="56" y="48" width="208" height="136" rx="20" fill="var(--color-primary)" />
        <rect x="74" y="67" width="172" height="94" rx="14" fill="var(--color-surface)" />
        <circle cx="101" cy="96" r="15" fill="var(--color-surface-tint)" />
        <path d="M94 96h14m-7-7v14" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
        <rect x="127" y="87" width="87" height="8" rx="4" fill="var(--color-ink)" />
        <rect x="127" y="102" width="58" height="7" rx="3.5" fill="var(--color-line)" />
        <rect x="91" y="130" width="138" height="8" rx="4" fill="var(--color-line)" />
        <circle cx="82" cy="184" r="12" fill="var(--color-accent)" />
        <circle cx="238" cy="47" r="12" fill="var(--color-success)" />
      </g>}
      {step === 3 && <g>
        <rect x="67" y="36" width="186" height="156" rx="18" fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth="2" />
        <rect x="87" y="55" width="88" height="9" rx="4.5" fill="var(--color-ink)" />
        <circle cx="126" cy="127" r="39" fill="none" stroke="var(--color-line)" strokeWidth="15" />
        <path d="M126 88a39 39 0 0 1 36 53" fill="none" stroke="var(--color-primary)" strokeWidth="15" strokeLinecap="round" />
        <path d="M162 141a39 39 0 0 1-62 13" fill="none" stroke="var(--color-accent)" strokeWidth="15" strokeLinecap="round" />
        <rect x="183" y="101" width="47" height="8" rx="4" fill="var(--color-primary)" />
        <rect x="183" y="116" width="36" height="7" rx="3.5" fill="var(--color-line)" />
        <rect x="183" y="140" width="39" height="8" rx="4" fill="var(--color-accent)" />
        <rect x="183" y="155" width="29" height="7" rx="3.5" fill="var(--color-line)" />
      </g>}
      {step === 4 && <g>
        <path d="M67 47a18 18 0 0 1 18-18h128a18 18 0 0 1 18 18v79a18 18 0 0 1-18 18h-49l-30 29v-29H85a18 18 0 0 1-18-18Z" fill="var(--color-surface)" stroke="var(--color-line)" strokeWidth="2" />
        <rect x="92" y="58" width="82" height="8" rx="4" fill="var(--color-ink)" />
        <rect x="92" y="76" width="126" height="8" rx="4" fill="var(--color-line)" />
        <rect x="92" y="94" width="98" height="8" rx="4" fill="var(--color-line)" />
        <rect x="131" y="118" width="86" height="10" rx="5" fill="var(--color-primary)" />
        <circle cx="238" cy="174" r="24" fill="var(--color-accent)" />
        <path d="M238 160v28m-9-19h18m-18 10h18" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
      </g>}
    </svg>
  );
}
