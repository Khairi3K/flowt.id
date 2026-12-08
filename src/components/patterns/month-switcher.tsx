"use client";
import { addMonths, format, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { jakartaDate } from "@/lib/dates";
import { IconButton } from "@/components/ui/icon-button";
interface MonthSwitcherProps {
  month: string;
  onMonthChange: (month: string) => void;
  currentMonth?: string;
}
export function MonthSwitcher({
  month,
  onMonthChange,
  currentMonth = jakartaDate().slice(0, 7),
}: MonthSwitcherProps) {
  const date = parseISO(`${month}-01`);
  const nextMonth = format(addMonths(date, 1), "yyyy-MM");
  return (
    <div className="min-h-control-md flex items-center justify-between gap-3">
      <IconButton
        label="Bulan sebelumnya"
        onClick={() => onMonthChange(format(addMonths(date, -1), "yyyy-MM"))}
      >
        <ChevronLeft className="size-icon-md" aria-hidden="true" />
      </IconButton>
      <p aria-live="polite" className="text-title font-title text-ink">
        {format(date, "MMMM yyyy", { locale: id })}
      </p>
      <IconButton
        label="Bulan berikutnya"
        onClick={() => onMonthChange(nextMonth)}
        disabled={month >= currentMonth}
      >
        <ChevronRight className="size-icon-md" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
