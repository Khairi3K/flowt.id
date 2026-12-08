"use client";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { IconButton } from "@/components/ui/icon-button";
interface SearchFieldProps {
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}
export function SearchField({
  label = "Cari",
  value,
  onValueChange,
  placeholder = "Cari akun atau mata uang",
}: SearchFieldProps) {
  return (
    <div className="relative">
      <Input
        label={label}
        labelVisibility="hidden"
        name="search"
        type="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        placeholder={placeholder}
        startIcon={<Search className="size-icon-md" />}
        className={value ? "pr-12" : ""}
      />
      {value && (
        <IconButton
          label="Hapus pencarian"
          shape="round"
          onClick={() => onValueChange("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 border-0"
        >
          <X className="size-icon-sm" aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}
