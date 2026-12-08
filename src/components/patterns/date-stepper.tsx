"use client";
import { addDays, format, parseISO } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { jakartaDate, formatLocalDate } from "@/lib/dates";
import { IconButton } from "@/components/ui/icon-button";
interface DateStepperProps {
  date: string;
  onDateChange: (date: string) => void;
  today?: string;
}
export function DateStepper({
  date,
  onDateChange,
  today = jakartaDate(),
}: DateStepperProps) {
  const day = parseISO(`${date}T12:00:00`);
  const previous = format(addDays(day, -1), "yyyy-MM-dd");
  const next = format(addDays(day, 1), "yyyy-MM-dd");
  const yesterday = format(
    addDays(parseISO(`${today}T12:00:00`), -1),
    "yyyy-MM-dd",
  );
  const label =
    date === today
      ? "Hari ini"
      : date === yesterday
        ? "Kemarin"
        : formatLocalDate(date, "d MMM yyyy");
  return (
    <div className="min-h-control-md flex items-center justify-between gap-3">
      <IconButton
        label="Hari sebelumnya"
        onClick={() => onDateChange(previous)}
      >
        <ChevronLeft className="size-icon-md" aria-hidden="true" />
      </IconButton>
      <div className="text-body font-title text-ink flex items-center gap-2">
        <CalendarDays
          className="size-icon-md text-primary"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
      <IconButton
        label="Hari berikutnya"
        onClick={() => onDateChange(next)}
        disabled={date >= today}
      >
        <ChevronRight className="size-icon-md" aria-hidden="true" />
      </IconButton>
    </div>
  );
}
