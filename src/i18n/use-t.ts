import { en } from "./en";
import { id } from "./id";
export function translate(locale: "id" | "en", key: keyof typeof id): string {
  return locale === "id" ? id[key] : en[key];
}
