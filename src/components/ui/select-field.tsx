"use client";
import { Children, isValidElement, useId, useRef, useState, type ChangeEvent, type FocusEventHandler, type InputHTMLAttributes, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { ResponsiveDialog } from "./responsive-dialog";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

type OptionProps = { value?: string; children?: ReactNode; disabled?: boolean };
interface SelectFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"> {
  label: string; labelClassName?: string; error?: string; children: ReactNode; value?: string; defaultValue?: string; onChange?: (event: ChangeEvent<HTMLSelectElement>) => void; onBlur?: FocusEventHandler<HTMLButtonElement>; ref?: React.Ref<HTMLInputElement>;
}
export function SelectField({ label, labelClassName = "", error, id, children, className = "", value, defaultValue, onChange, disabled, name, onBlur, ref, ...props }: SelectFieldProps) {
  const generatedId = useId(); const selectId = id ?? generatedId;
  const [open, setOpen] = useState(false), [internalValue, setInternalValue] = useState(defaultValue ?? ""), [search, setSearch] = useState("");
  const optionsRef = useRef<HTMLDivElement>(null);
  const selectedValue = value ?? internalValue;
  const options = Children.toArray(children).filter((child): child is ReactElement<OptionProps> => isValidElement<OptionProps>(child) && child.type === "option").map((child) => ({ value: String(child.props.value ?? child.props.children ?? ""), label: child.props.children, disabled: child.props.disabled }));
  const selected = options.find((option) => option.value === selectedValue);
  const visibleOptions = options.filter((option) => !search || optionText(option.label).toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID")));
  function setValue(next: string) {
    if (value === undefined) setInternalValue(next);
    const target = { value: next, name: name ?? "" };
    onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
  }
  function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = [...(optionsRef.current?.querySelectorAll<HTMLButtonElement>("[role=option]:not(:disabled)") ?? [])];
    const index = items.indexOf(event.currentTarget);
    const next = event.key === "Home" ? items[0] : event.key === "End" ? items.at(-1) : event.key === "ArrowDown" ? items[Math.min(index + 1, items.length - 1)] : items[Math.max(index - 1, 0)];
    next?.focus();
  }
  const assignRef = (node: HTMLInputElement | null) => { if (typeof ref === "function") ref(node); else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node; };
  return <div className="grid gap-2">
    <label htmlFor={selectId} className={`text-body-sm font-title text-ink ${labelClassName}`}>{label}</label>
    <input ref={assignRef} type="hidden" name={name} value={selectedValue} aria-invalid={Boolean(error)} onChange={() => undefined} {...props} />
    <button id={selectId} type="button" data-value={selectedValue} aria-describedby={error ? `${selectId}-error` : undefined} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onBlur={onBlur as React.FocusEventHandler<HTMLButtonElement>} onClick={() => setOpen(true)} className={`flex min-h-control-md w-full items-center justify-between gap-3 rounded-control border bg-surface px-3 text-left text-body text-ink focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-canvas ${error ? "border-danger" : "border-border-input"} ${className}`}><span className={selected ? "truncate" : "truncate text-muted"}>{selected?.label ?? "Pilih opsi"}</span><ChevronDown size={18} aria-hidden="true"/></button>
    {error && <p id={`${selectId}-error`} className="text-body-sm text-danger">{error}</p>}
    <ResponsiveDialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setSearch(""); }} title={label}><div className="grid gap-3"><label className="flex min-h-control-md items-center gap-2 rounded-control border border-border-input bg-surface px-3 focus-within:ring-2 focus-within:ring-focus"><Search size={18} className="text-muted" aria-hidden="true"/><span className="sr-only">{t("commonSearchOptions")}</span><input aria-label={t("commonSearchOptions")} value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 bg-transparent text-body outline-none" placeholder={t("commonSearchOptions")}/></label><div ref={optionsRef} role="listbox" aria-label={label} className="grid max-h-72 gap-1 overflow-y-auto">{visibleOptions.map((option) => <button key={option.value} type="button" role="option" data-value={option.value} aria-selected={selectedValue === option.value} disabled={option.disabled} onKeyDown={moveFocus} onClick={() => setValue(option.value)} className="flex min-h-12 items-center justify-between gap-3 rounded-control px-3 text-left hover:bg-surface-muted disabled:opacity-50">{option.label}<span className="w-5">{selectedValue === option.value && <Check size={18} aria-hidden="true"/>}</span></button>)}{visibleOptions.length === 0 && <p className="p-3 text-body-sm text-muted">{t("commonNoOptions")}</p>}</div></div></ResponsiveDialog>
  </div>;
}

function optionText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(optionText).join(" ");
  return "";
}
