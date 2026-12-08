import { Check } from "lucide-react";
export interface ChipOption {
  value: string;
  label: string;
}
interface ChipGroupProps {
  label: string;
  options: readonly ChipOption[];
  selectionMode?: "single" | "multiple";
  value: string | readonly string[];
  onValueChange: (value: string | string[]) => void;
}
export function ChipGroup({
  label,
  options,
  selectionMode = "single",
  value,
  onValueChange,
}: ChipGroupProps) {
  const selected = Array.isArray(value) ? value : [value];
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (selectionMode === "single")
                onValueChange(active ? "" : option.value);
              else
                onValueChange(
                  active
                    ? selected.filter((item) => item !== option.value)
                    : [...selected, option.value],
                );
            }}
            className={`min-h-control-sm rounded-pill text-body-sm duration-fast focus-visible:outline-focus inline-flex items-center gap-2 border px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:bg-canvas"}`}
          >
            {active && selectionMode === "multiple" && (
              <Check size={16} aria-hidden="true" />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
