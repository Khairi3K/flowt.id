import * as RadixSwitch from "@radix-ui/react-switch";
import { useId } from "react";
interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}
export function Switch({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
}: SwitchProps) {
  const id = useId();
  return (
    <div className="min-h-control-lg flex items-center justify-between gap-4">
      <div className="grid gap-1">
        <label htmlFor={id} className="text-body font-title text-ink">
          {label}
        </label>
        {description && (
          <p className="text-body-sm text-muted">{description}</p>
        )}
      </div>
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="rounded-pill bg-status-bg duration-fast data-[state=checked]:bg-primary focus-visible:outline-focus relative h-11 w-12 shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
      >
        <RadixSwitch.Thumb className="bg-surface shadow-card duration-fast absolute top-1/2 left-1 block size-5 -translate-y-1/2 rounded-full transition-transform data-[state=checked]:translate-x-5" />
      </RadixSwitch.Root>
    </div>
  );
}
