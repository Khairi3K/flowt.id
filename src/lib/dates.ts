import { format, getDaysInMonth, parseISO } from "date-fns";
import { enUS, id } from "date-fns/locale";

const jakartaParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function jakartaDate(date: Date = new Date()): string {
  const parts = jakartaParts.formatToParts(date);
  const part = (type: "year" | "month" | "day") =>
    parts.find((item) => item.type === type)?.value ?? "00";
  return `${part("year")}-${part("month")}-${part("day")}`;
}
export function monthKey(date: Date): string {
  return format(date, "yyyy-MM");
}
export function formatLocalDate(date: string, pattern = "d MMMM yyyy", locale?: "id" | "en"): string {
  const activeLocale = locale ?? (typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "id");
  return format(parseISO(`${date}T12:00:00`), pattern, { locale: activeLocale === "en" ? enUS : id });
}
export function daysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return getDaysInMonth(new Date(Date.UTC(year!, monthNumber! - 1, 1)));
}
