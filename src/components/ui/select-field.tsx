import { useId, type SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  labelClassName?: string;
  error?: string;
}

export function SelectField({ label, labelClassName = "", error, id, children, className = "", ...props }: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={selectId} className={`text-body-sm font-title text-ink ${labelClassName}`}>{label}</label>
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-control-md w-full rounded-control border bg-surface px-3 text-body text-ink focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-canvas ${error ? "border-danger" : "border-border-input"} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p id={errorId} className="text-body-sm text-danger">{error}</p>}
    </div>
  );
}
