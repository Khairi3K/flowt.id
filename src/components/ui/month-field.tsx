"use client";
import { currentLocale, localizedText } from "@/i18n/inline";
import { useState } from "react";
import { format, parse } from "date-fns";
import { enUS, id } from "date-fns/locale";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { ResponsiveDialog } from "./responsive-dialog";

export function MonthField({ label, value, onChange }: { label: string; value: string; onChange: (month: string) => void }) {
  const locale = currentLocale();
  const dateLocale = locale === "en" ? enUS : id;
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(Number(value.slice(0, 4)) || new Date().getFullYear());
  const selected = parse(value + "-01", "yyyy-MM-dd", new Date());
  return <div className="grid gap-2"><span className="text-body-sm font-title text-ink">{label}</span><button type="button" aria-label={`${label}, ${format(selected, "MMMM yyyy", { locale: dateLocale })}`} aria-haspopup="dialog" aria-expanded={open} onClick={() => { setYear(Number(value.slice(0, 4)) || new Date().getFullYear()); setOpen(true); }} className="flex min-h-control-md items-center justify-between rounded-control border border-border-input bg-surface px-3 text-left text-body text-ink"><span>{format(selected, "MMMM yyyy", { locale: dateLocale })}</span><ChevronDown size={18}/></button><ResponsiveDialog open={open} onOpenChange={setOpen} title={label}><div className="grid gap-3"><div className="flex items-center justify-between"><button type="button" aria-label={localizedText("Tahun sebelumnya")} onClick={() => setYear((current) => current - 1)} className="grid size-11 place-items-center rounded-control hover:bg-surface-muted"><ChevronLeft/></button><strong>{year}</strong><button type="button" aria-label={localizedText("Tahun berikutnya")} onClick={() => setYear((current) => current + 1)} className="grid size-11 place-items-center rounded-control hover:bg-surface-muted"><ChevronRight/></button></div><div data-calendar-month={`${year}-01`} className="grid grid-cols-3 gap-2">{Array.from({ length: 12 }, (_, index) => { const date = new Date(year, index, 1); const month = format(date, "yyyy-MM"); return <button key={month} data-month={month} type="button" aria-pressed={value === month} className="min-h-12 rounded-control bg-surface-muted text-body-sm aria-pressed:bg-primary aria-pressed:text-on-primary" onClick={() => { onChange(month); setOpen(false); }}>{format(date, "MMM", { locale: dateLocale })}</button>; })}</div></div></ResponsiveDialog></div>;
}
