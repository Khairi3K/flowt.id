import { en } from "./en";
import { id } from "./id";
export function translate(locale: "id" | "en", key: keyof typeof id, values?: Record<string, string | number>): string {
  const activeLocale = typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : locale;
  const message = activeLocale === "id" ? id[key] : en[key];
  return message.replace(/\{(\w+)\}/g, (_, name: string) => String(values?.[name] ?? `{${name}}`));
}
