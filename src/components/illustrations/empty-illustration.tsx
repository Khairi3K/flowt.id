export type EmptyIllustrationName = "coins" | "receipt" | "calendar" | "folder" | "target";

const labels: Record<EmptyIllustrationName, string> = {
  coins: "Tumpukan koin",
  receipt: "Kuitansi",
  calendar: "Kalender",
  folder: "Folder",
  target: "Target",
};

export function EmptyIllustration({ name, decorative = true }: { name: EmptyIllustrationName; decorative?: boolean }) {
  return <svg data-empty-illustration={name} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : labels[name]} aria-hidden={decorative ? true : undefined} viewBox="0 0 160 120" fill="none" className="h-30 w-40 text-primary" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 86c0-18 27-34 62-34s62 16 62 34-27 26-62 26-62-8-62-26Z" fill="var(--color-surface-tint)" />
    {name === "coins" && <><ellipse cx="80" cy="84" rx="34" ry="12" stroke="currentColor" strokeWidth="2"/><path d="M46 70v14c0 7 15 12 34 12s34-5 34-12V70M46 58v12c0 7 15 12 34 12s34-5 34-12V58" stroke="currentColor" strokeWidth="2"/><ellipse cx="80" cy="58" rx="34" ry="12" stroke="currentColor" strokeWidth="2"/><circle cx="124" cy="38" r="7" fill="var(--color-accent)"/></>}
    {name === "receipt" && <><path d="M51 22h49l12 12v63l-7-5-8 5-8-5-9 5-8-5-9 5-7-5-8 5-6-5V22Z" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M100 22v14h12M64 48h34M64 61h34M64 74h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="118" cy="88" r="6" fill="var(--color-accent)"/></>}
    {name === "calendar" && <><rect x="39" y="28" width="82" height="66" rx="8" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2"/><path d="M39 47h82M58 22v13M102 22v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M57 61h8m13 0h8m13 0h8M57 76h8m13 0h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="118" cy="85" r="6" fill="var(--color-accent)"/></>}
    {name === "folder" && <><path d="M31 43a7 7 0 0 1 7-7h29l9 10h46a7 7 0 0 1 7 7v34a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7V43Z" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M35 56h90" stroke="currentColor" strokeWidth="2"/><circle cx="108" cy="77" r="7" fill="var(--color-accent)"/></>}
    {name === "target" && <><circle cx="78" cy="61" r="34" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2"/><circle cx="78" cy="61" r="22" stroke="currentColor" strokeWidth="2"/><circle cx="78" cy="61" r="9" stroke="currentColor" strokeWidth="2"/><path d="m78 61 37-33m-12 0h12v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="116" cy="82" r="6" fill="var(--color-accent)"/></>}
  </svg>;
}
