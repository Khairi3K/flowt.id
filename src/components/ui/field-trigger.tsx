
import { localizedText } from "@/i18n/inline";import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
interface FieldTriggerProps {
  label: string;
  value?: string;
  placeholder?: string;
  icon?: ReactNode;
  onClick: () => void;
  className?: string;
}
export function FieldTrigger({
  label,
  value,
  placeholder = localizedText("Pilih"),
  icon,
  onClick,
  className = "",
}: FieldTriggerProps) {
  return (
    <button
      type="button"
      aria-label={`${label}: ${value ?? placeholder}`}
      onClick={onClick}
      className={`min-h-control-md rounded-control border-line bg-surface text-body text-ink hover:bg-canvas focus-visible:outline-focus flex w-full items-center gap-3 border px-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
    >
      {icon && (
        <span
          className="size-icon-md text-muted grid shrink-0 place-items-center"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">
        {value ?? <span className="text-muted">{placeholder}</span>}
      </span>
      <ChevronDown
        className="size-icon-md text-muted shrink-0"
        aria-hidden="true"
      />
    </button>
  );
}
