import { en } from "./en";
import { id } from "./id";
import { isPseudoLocale, pseudoLocalize } from "./pseudo";
export function translate(locale: "id" | "en", key: keyof typeof id, values?: Record<string, string | number>): string {
  const documentLocale = typeof document !== "undefined" ? document.documentElement.lang : "";
  const activeLocale = isPseudoLocale() ? "xx" : documentLocale === "en" ? "en" : locale;
  const message = activeLocale === "id" ? id[key] : en[key];
  const formatted = message.replace(/\{(\w+)\}/g, (_, name: string) => String(values?.[name] ?? `{${name}}`));
  return activeLocale === "xx" ? pseudoLocalize(formatted) : formatted;
}

\n