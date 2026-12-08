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
  compact?: boolean;
  previousLabel?: string;
  nextLabel?: string;
}
export function MonthSwitcher({
  month,
  onMonthChange,
  currentMonth = jakartaDate().slice(0, 7),
  compact = false,
  previousLabel = "Bulan sebelumnya",
  nextLabel = "Bulan berikutnya",
}: MonthSwitcherProps) {
  const date = parseISO(`${month}-01`);
  const nextMonth = format(addMonths(date, 1), "yyyy-MM");
  return (
    <div className="min-h-control-md flex min-w-0 items-center justify-between gap-2">
      <IconButton
        label={previousLabel}
        className={compact ? "size-control-sm" : ""}
        onClick={() => onMonthChange(format(addMonths(date, -1), "yyyy-MM"))}
      >
        <ChevronLeft className="size-icon-md" aria-hidden="true" />
      </IconButton>
      <p aria-live="polite" className={`min-w-0 text-center font-title text-ink ${compact ? "text-body-sm sm:text-title" : "text-title"}`}>
        {format(date, "MMMM yyyy", { locale: id })}
      </p>
      <IconButton
        label={nextLabel}
        className={compact ? "size-control-sm" : ""}
        onClick={() => onMonthChange(nextMonth)}
        disabled={month >= currentMonth}
      >
        <ChevronRight className="size-icon-md" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
