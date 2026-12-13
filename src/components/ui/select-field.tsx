"use client";
import { localizedText } from "@/i18n/inline";
import { Children, isValidElement, useId, useRef, useState, type ChangeEvent, type FocusEventHandler, type InputHTMLAttributes, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { Check, ChevronDown, Search, Plus } from "lucide-react";
import { Button } from "./button";
import { ResponsiveDialog } from "./responsive-dialog";
import { translate } from "@/i18n/use-t";
import { CategoryIcon } from "@/components/patterns/category-icon";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

type OptionProps = { value?: string; children?: ReactNode; disabled?: boolean; "data-icon"?: string; "data-group"?: string; "data-kind"?: "income" | "expense" };
type CategoryColor = "food" | "transport" | "homeBills" | "shopping" | "healthEducation" | "lifestyle" | "familySocial" | "finance" | "other" | "income";
interface SelectFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"> {
  label: string; labelClassName?: string; error?: string; children: ReactNode; value?: string; defaultValue?: string; onChange?: (event: ChangeEvent<HTMLSelectElement>) => void; onBlur?: FocusEventHandler<HTMLButtonElement>; ref?: React.Ref<HTMLInputElement>; recentValues?: string[]; onCreateOption?: (name: string, icon: string, colorGroup: CategoryColor) => Promise<string | null>;
}
export function SelectField({ label, labelClassName = "", error, id, children, className = "", value, defaultValue, onChange, disabled, name, onBlur, ref, recentValues = [], onCreateOption, ...props }: SelectFieldProps) {
  const generatedId = useId(); const selectId = id ?? generatedId;
  const [open, setOpen] = useState(false), [internalValue, setInternalValue] = useState(defaultValue ?? ""), [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false), [newName, setNewName] = useState(""), [newIcon, setNewIcon] = useState("shapes"), [newColor, setNewColor] = useState<CategoryColor>("other"), [savingNew, setSavingNew] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);
  const selectedValue = value ?? internalValue;
  const options = Children.toArray(children).filter((child): child is ReactElement<OptionProps> => isValidElement<OptionProps>(child) && child.type === "option").map((child) => ({ value: String(child.props.value ?? child.props.children ?? ""), label: child.props.children, disabled: child.props.disabled, icon: child.props["data-icon"], group: child.props["data-group"], kind: child.props["data-kind"] })).filter((option) => option.value !== "" || !/^pilih\b/i.test(optionText(option.label)));
  const selected = options.find((option) => option.value === selectedValue);
  const visibleOptions = options.filter((option) => !search || optionText(option.label).toLocaleLowerCase("id-ID").includes(search.toLocaleLowerCase("id-ID")));
  const recentOptions = recentValues.map((value) => visibleOptions.find((option) => option.value === value)).filter((option) => option !== undefined);
  const groupedOptions = visibleOptions.filter((option) => !recentValues.includes(option.value));
  const groupLabels: Record<string, string> = typeof document !== "undefined" && document.documentElement.lang === "en" ? { food: "Food", transport: "Transport", homeBills: "Bills & home", shopping: "Shopping", healthEducation: "Health & education", lifestyle: "Lifestyle", familySocial: "Family & social", finance: "Finance", other: "Other", income: "Income" } : { food: "Makanan", transport: "Transportasi", homeBills: localizedText("Tagihan & rumah"), shopping: "Belanja", healthEducation: "Kesehatan & pendidikan", lifestyle: "Gaya hidup", familySocial: "Keluarga & sosial", finance: "Keuangan", other: localizedText("Lainnya"), income: localizedText("Pemasukan") };
  const renderOption = (option: typeof options[number]) => <button key={option.value} type="button" role="option" data-value={option.value} aria-selected={selectedValue === option.value} disabled={option.disabled} onKeyDown={moveFocus} onClick={() => setValue(option.value)} className="flex min-h-12 items-center justify-between gap-3 rounded-control px-3 text-left hover:bg-surface-muted disabled:opacity-50">{option.icon && option.kind ? <span className="flex min-w-0 items-center gap-3"><CategoryIcon category={{ id: option.value, name: optionText(option.label), kind: option.kind, icon: option.icon }} size="sm"/><span className="truncate">{option.label}</span></span> : option.label}<span className="w-5">{selectedValue === option.value && <Check size={18} aria-hidden="true"/>}</span></button>;
  function setValue(next: string) {
    if (value === undefined) setInternalValue(next);
    const target = { value: next, name: name ?? "" };
    onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
  }
  async function createOption() {
    if (!onCreateOption || !newName.trim() || savingNew) return;
    setSavingNew(true);
    try { const next = await onCreateOption(newName.trim(), newIcon, newColor); if (next) { setValue(next); setCreating(false); setNewName(""); } }
    finally { setSavingNew(false); }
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
    <button id={selectId} type="button" data-value={selectedValue} aria-describedby={error ? `${selectId}-error` : undefined} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onBlur={onBlur as React.FocusEventHandler<HTMLButtonElement>} onClick={() => setOpen(true)} className={`flex min-h-control-md w-full items-center justify-between gap-3 rounded-control border bg-surface px-3 text-left text-body text-ink focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:bg-canvas ${error ? "border-danger" : "border-border-input"} ${className}`}><span className={selected ? "truncate" : "truncate text-muted"}>{selected?.label ?? localizedText("Pilih opsi")}</span><ChevronDown size={18} aria-hidden="true"/></button>
    {error && <p id={`${selectId}-error`} className="text-body-sm text-danger">{error}</p>}
    <ResponsiveDialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) { setSearch(""); setCreating(false); } }} title={label}><div className="grid gap-3"><label className="flex min-h-control-md items-center gap-2 rounded-control border border-border-input bg-surface px-3 focus-within:ring-2 focus-within:ring-focus"><Search size={18} className="text-muted" aria-hidden="true"/><span className="sr-only">{t("commonSearchOptions")}</span><input aria-label={t("commonSearchOptions")} value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 bg-transparent text-body outline-none" placeholder={t("commonSearchOptions")}/></label><div ref={optionsRef} role="listbox" aria-label={label} className="grid max-h-72 gap-2 overflow-y-auto">{recentOptions.length > 0 && <section className="grid gap-1"><h3 className="px-3 pt-2 text-caption font-title text-muted">{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Recently used" : "Terakhir dipakai"}</h3>{recentOptions.map(renderOption)}</section>}{groupedOptions.length > 0 && <section className="grid gap-1">{groupedOptions.map((option, index) => <div key={option.value}>{(index === 0 || groupedOptions[index - 1]?.group !== option.group) && option.group && <h3 className="px-3 pt-2 text-caption font-title text-muted">{groupLabels[option.group] ?? option.group}</h3>}{renderOption(option)}</div>)}</section>}{visibleOptions.length === 0 && <p className="p-3 text-body-sm text-muted">{t("commonNoOptions")}</p>}</div>{onCreateOption && <div className="border-t border-line pt-3">{!creating ? <Button variant="outline" fullWidth onClick={() => setCreating(true)}><Plus size={18} aria-hidden="true"/>{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Create category" : "Buat kategori"}</Button> : <div className="grid gap-3"><label className="grid gap-1 text-body-sm font-title">{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Category name" : "Nama kategori"}<input aria-label={typeof document !== "undefined" && document.documentElement.lang === "en" ? "New category name" : "Nama kategori baru"} maxLength={60} value={newName} onChange={(event) => setNewName(event.target.value)} className="min-h-11 rounded-control border border-border-input bg-surface px-3 font-body"/></label><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Icon" : "Ikon"}</legend><div className="flex flex-wrap gap-2">{["shapes", "utensils", "wallet", "house", "gift", "tag"].map((icon) => <button key={icon} type="button" aria-label={`${typeof document !== "undefined" && document.documentElement.lang === "en" ? "Icon" : "Ikon"} ${icon}`} aria-pressed={newIcon === icon} onClick={() => setNewIcon(icon)} className="grid size-11 place-items-center rounded-control border border-line aria-pressed:border-focus"><CategoryIcon category={{ id: "custom", name: icon, kind: "expense", icon }} size="sm"/></button>)}</div></fieldset><fieldset className="grid gap-2"><legend className="text-body-sm font-title">{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Color" : "Warna"}</legend><div className="flex flex-wrap gap-2">{(["food", "transport", "shopping", "lifestyle", "finance", "other"] as const).map((color) => <button key={color} type="button" aria-label={`${typeof document !== "undefined" && document.documentElement.lang === "en" ? "Color" : "Warna"} ${color}`} aria-pressed={newColor === color} onClick={() => setNewColor(color)} className={`size-11 rounded-pill border-2 aria-pressed:border-focus ${color === "food" ? "bg-category-food" : color === "transport" ? "bg-category-transport" : color === "shopping" ? "bg-category-shopping" : color === "lifestyle" ? "bg-category-entertainment" : color === "finance" ? "bg-category-education" : "bg-category-other"}`} />)}</div></fieldset><Button disabled={!newName.trim()} loading={savingNew} onClick={() => void createOption()}>{typeof document !== "undefined" && document.documentElement.lang === "en" ? "Save category" : localizedText("Simpan kategori")}</Button></div>}</div>}</div></ResponsiveDialog>
  </div>;
}

function optionText(value: ReactNode): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(optionText).join(" ");
  return "";
}
