
import { localizedText } from "@/i18n/inline";import { Send } from "lucide-react";
import { useId, useRef, type Ref, type TextareaHTMLAttributes } from "react";
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helperText?: string;
  error?: string;
  onSend?: (value: string) => void;
  sendLabel?: string;
  hideLabel?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}
export function Textarea({
  label,
  helperText,
  error,
  onSend,
  sendLabel = localizedText("Kirim pesan"),
  hideLabel = false,
  ref,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="grid gap-2">
      <label htmlFor={inputId} className={hideLabel ? "sr-only" : "text-body-sm font-title text-ink"}>
        {label}
      </label>
      <div className={`rounded-panel bg-surface focus-within:border-focus focus-within:ring-focus/20 flex items-end gap-2 border p-2 focus-within:ring-2 ${error ? "border-danger" : "border-border-input"}`}>
        <textarea
          ref={(node) => {
            textareaRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? messageId : undefined}
          className={`text-body text-ink placeholder:text-muted min-h-20 min-w-0 flex-1 resize-y bg-transparent p-2 outline-none ${className}`}
          {...props}
        />
        {onSend && (
          <button
            type="button"
            aria-label={sendLabel}
            onClick={() => {
              const value = textareaRef.current?.value.trim();
              if (value) onSend(value);
            }}
            className="size-control-md bg-primary text-on-primary hover:bg-primary-strong focus-visible:outline-focus grid shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Send className="size-icon-md" aria-hidden="true" />
          </button>
        )}
      </div>
      {(error || helperText) && <p id={messageId} className={`text-caption ${error ? "text-danger" : "text-muted"}`}>{error ?? helperText}</p>}
    </div>
  );
}
