"use client";
import { addMonths, format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { jakartaDate } from "@/lib/dates";
import { IconButton } from "@/components/ui/icon-button";
import { translate } from "@/i18n/use-t";
import { formatLocalDate } from "@/lib/dates";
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
  previousLabel = translate("id", "monthPrevious"),
  nextLabel = translate("id", "monthNext"),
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
        {formatLocalDate(`${month}-01`, "MMMM yyyy")}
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
