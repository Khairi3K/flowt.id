interface PeriodSelectProps {
  value: "monthly" | "weekly" | "yearly";
  onValueChange: (value: "monthly" | "weekly" | "yearly") => void;
  label?: string;
}
const options = [
  { value: "monthly", label: "Bulanan" },
  { value: "weekly", label: "Mingguan" },
  { value: "yearly", label: "Tahunan" },
] as const;
export function PeriodSelect({
  value,
  onValueChange,
  label = "Periode laporan",
}: PeriodSelectProps) {
  return (
    <label className="text-body-sm text-muted inline-grid gap-1">
      {label}
      <select
        name="period"
        value={value}
        onChange={(event) =>
          onValueChange(event.currentTarget.value as PeriodSelectProps["value"])
        }
        className="min-h-control-sm rounded-control border-border-input bg-surface text-body-sm text-ink focus-visible:outline-focus border px-3 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
