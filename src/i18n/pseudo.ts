const accents: Record<string, string> = {
  a: "\u00e1", e: "\u00eb", i: "\u00ef", o: "\u00f6", u: "\u00fc",
  A: "\u00c1", E: "\u00cb", I: "\u00cf", O: "\u00d6", U: "\u00dc",
};

export function pseudoLocalize(value: string): string {
  const expanded = value.replace(/[aeiouAEIOU]/g, (letter) => accents[letter] ?? letter);
  const padding = "~".repeat(Math.ceil(value.length * 0.35));
  return `\u27e6${expanded}${padding}\u27e7`;
}

export function isPseudoLocale(): boolean {
  if (typeof document === "undefined") return false;
  const queryLocale = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("lang");
  return document.documentElement.lang === "xx" || queryLocale === "xx";
}
