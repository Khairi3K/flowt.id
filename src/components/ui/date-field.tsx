"use client";
import { currentLocale, localizedText } from "@/i18n/inline";
import { useId, useRef, useState, type ChangeEvent, type FocusEventHandler, type InputHTMLAttributes, type ReactNode } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameDay, parseISO, startOfMonth, subDays } from "date-fns";
import { enUS, id } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { ResponsiveDialog } from "./responsive-dialog";
import { jakartaDate } from "@/lib/dates";

interface DateFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"> {
  label: string; value?: string; defaultValue?: string; onChange?: (event: ChangeEvent<HTMLInputElement>) => void; onBlur?: FocusEventHandler<HTMLButtonElement>; ref?: React.Ref<HTMLInputElement>; hint?: ReactNode;
  error?: string; allowFuture?: boolean;
}
export function DateField({ label, value, defaultValue, onChange, onBlur, ref, name, min, max, disabled, id: idProp, className = "", hint, error, allowFuture = false, ...props }: DateFieldProps) {
  const generatedId = useId(), fieldId = idProp ?? generatedId;
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const selected = value ?? internalValue;
  const today = jakartaDate();
  const maxDate = allowFuture ? max : max ?? today;
  const locale = currentLocale();
  const dateLocale = locale === "en" ? enUS : id;
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(selected ? parseISO(selected + "T12:00:00") : parseISO(today + "T12:00:00")));
  const inputRef = useRef<HTMLInputElement>(null);
  const days = eachDayOfInterval({ start: startOfMonth(visibleMonth), end: endOfMonth(visibleMonth) });
  const leading = (getDay(startOfMonth(visibleMonth)) + 6) % 7;
  const formatter = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
  function choose(date: Date) {
    const next = format(date, "yyyy-MM-dd");
    if ((min && next < min) || (maxDate && next > maxDate)) return;
    if (value === undefined) setInternalValue(next);
    const target = { value: next, name: name ?? "" };
    onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLInputElement>);
    setOpen(false);
  }
  const assignRef = (node: HTMLInputElement | null) => { (inputRef as { current: HTMLInputElement | null }).current = node; if (typeof ref === "function") ref(node); else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node; };
  return <div className="grid gap-2"><label htmlFor={fieldId} className="text-body-sm font-title text-ink">{label}</label><input ref={assignRef} type="hidden" name={name} value={selected} aria-invalid={Boolean(error)} onChange={() => undefined} {...props}/><button id={fieldId} type="button" data-date-value={selected} disabled={disabled} onBlur={onBlur} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className={`flex min-h-control-md w-full items-center justify-between gap-3 rounded-control border px-3 text-left text-body text-ink ${error ? "border-danger" : "border-border-input"} bg-surface ${className}`}><span>{selected ? formatter.format(parseISO(selected + "T12:00:00")) : hint ?? localizedText("Pilih tanggal")}</span><CalendarDays size={18} aria-hidden="true"/></button>{error && <p className="text-body-sm text-danger">{error}</p>}<ResponsiveDialog open={open} onOpenChange={setOpen} title={label} description={selected ? formatter.format(parseISO(selected + "T12:00:00")) : undefined}><div data-calendar-month={format(visibleMonth, "yyyy-MM")} className="grid gap-3"><div className="flex items-center justify-between"><button type="button" aria-label={localizedText("Bulan sebelumnya")} className="grid size-11 place-items-center rounded-control hover:bg-surface-muted" onClick={() => setVisibleMonth((month) => addMonths(month, -1))}><ChevronLeft aria-hidden="true"/></button><h3 className="font-title">{format(visibleMonth, "MMMM yyyy", { locale: dateLocale })}</h3><button type="button" aria-label={localizedText("Bulan berikutnya")} className="grid size-11 place-items-center rounded-control hover:bg-surface-muted" onClick={() => setVisibleMonth((month) => addMonths(month, 1))}><ChevronRight aria-hidden="true"/></button></div><div className="grid grid-cols-7 text-center text-caption text-muted">{(locale === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]).map((day) => <span key={day} className="py-2">{day}</span>)}{Array.from({ length: leading }, (_, i) => <span key={`empty-${i}`}/ >)}{days.map((day) => { const iso = format(day, "yyyy-MM-dd"), outOfRange = Boolean((min && iso < min) || (maxDate && iso > maxDate)); return <button key={iso} data-date={iso} type="button" disabled={outOfRange} aria-pressed={Boolean(selected && isSameDay(day, parseISO(selected + "T12:00:00")))} onClick={() => choose(day)} className="mx-auto grid size-10 place-items-center rounded-pill text-body-sm hover:bg-surface-tint aria-pressed:bg-primary aria-pressed:text-on-primary disabled:opacity-35">{format(day, "d")}</button>; })}</div><div className="grid grid-cols-3 gap-2"><button type="button" className="min-h-11 rounded-pill bg-surface-muted text-body-sm" onClick={() => choose(parseISO(today + "T12:00:00"))}>{localizedText("Hari ini" )}</button><button type="button" className="min-h-11 rounded-pill bg-surface-muted text-body-sm" onClick={() => choose(parseISO(format(subDays(parseISO(today + "T12:00:00"), 1), "yyyy-MM-dd") + "T12:00:00"))}>{localizedText("Kemarin" )}</button><button type="button" className="min-h-11 rounded-pill bg-surface-muted text-body-sm" onClick={() => setVisibleMonth(startOfMonth(parseISO(today + "T12:00:00")))}>{localizedText("Bulan ini" )}</button></div></div></ResponsiveDialog></div>;
}
