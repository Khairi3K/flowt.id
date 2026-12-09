import { useId, type InputHTMLAttributes, type ReactNode } from "react";
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  endAccessory?: ReactNode;
  labelVisibility?: "visible" | "hidden";
}
export function Input({
  label,
  helperText,
  error,
  startIcon,
  endIcon,
  endAccessory,
  labelVisibility = "visible",
  id,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  return (
    <div className="grid gap-2">
      <label
        htmlFor={inputId}
        className={
          labelVisibility === "hidden"
            ? "sr-only"
            : "text-body-sm font-title text-ink"
        }
      >
        {label}
      </label>
      <div
        className={`min-h-control-md rounded-control bg-surface duration-fast focus-within:border-focus focus-within:ring-focus/20 flex items-center gap-2 border px-3 transition-[border-color,box-shadow] focus-within:ring-2 ${error ? "border-danger" : "border-border-input"}`}
      >
        {startIcon && (
          <span
            className="size-icon-md text-muted grid shrink-0 place-items-center"
            aria-hidden="true"
          >
            {startIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? messageId : undefined}
          className={`text-body text-ink placeholder:text-muted min-h-control-sm min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          {...props}
        />
        {endIcon && (
          <span
            className="size-icon-md text-muted grid shrink-0 place-items-center"
            aria-hidden="true"
          >
            {endIcon}
          </span>
        )}
        {endAccessory}
      </div>
      {(error || helperText) && (
        <p
          id={messageId}
          className={`text-body-sm ${error ? "text-danger" : "text-muted"}`}
        >
          {error ?? helperText}
        </p>
      )}
    </div>
  );
}
