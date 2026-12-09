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
  return <fieldset className="grid gap-2"><legend className="text-body-sm text-muted">{label}</legend><div role="group" aria-label={label} className="inline-grid min-h-11 grid-cols-3 rounded-control bg-surface-muted p-1">{options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onValueChange(option.value)} className="min-h-11 rounded-control px-3 text-body-sm text-ink aria-pressed:bg-surface aria-pressed:font-title aria-pressed:text-primary aria-pressed:shadow-card">{option.label}</button>)}</div></fieldset>;
}
