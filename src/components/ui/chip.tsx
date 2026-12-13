
import { localizedText } from "@/i18n/inline";import Link from "next/link";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Avatar } from "./avatar";

type ChipProps =
  | {
      variant?: "suggestion";
      selected?: boolean;
      children: ReactNode;
      icon?: ReactNode;
      onClick?: () => void;
      href?: never;
      institution?: never;
    }
  | {
      variant: "account";
      children: ReactNode;
      institution: string;
      icon?: never;
      onClick?: () => void;
      href?: never;
    }
  | {
      variant: "add-account";
      children?: ReactNode;
      icon?: never;
      onClick?: () => void;
      href?: never;
      institution?: never;
    }
  | {
      variant?: "suggestion";
      selected?: boolean;
      children: ReactNode;
      icon?: ReactNode;
      href: string;
      onClick?: never;
      institution?: never;
    };
const chipStyle =
  "inline-flex min-h-control-sm max-w-full items-center gap-2 rounded-pill border border-line bg-surface px-3 text-body-sm text-ink transition-colors duration-fast hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60";
export function Chip(props: ChipProps) {
  const { children } = props;
  const selected = "selected" in props && props.selected;
  const className = `${chipStyle} ${selected ? "border-primary aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:hover:bg-primary-strong" : ""}`;
  const content = (
    <>
      {props.variant === "account" && (
        <Avatar
          fallback={props.institution.slice(0, 2)}
          size="sm"
          variant="monogram"
        />
      )}
      {props.variant === "suggestion" && props.icon}
      {props.variant === "add-account" && (
        <Plus className="size-icon-sm text-primary" aria-hidden="true" />
      )}
      <span className="truncate">
        {children ?? (props.variant === "add-account" ? localizedText("Tambah akun") : null)}
      </span>
    </>
  );
  if ("href" in props && props.href)
    return (
      <Link href={props.href} className={className}>
        {content}
      </Link>
    );
  if (props.onClick)
    return (
      <button type="button" onClick={props.onClick} aria-pressed={"selected" in props ? props.selected : undefined} className={className}>
        {content}
      </button>
    );
  return <span className={className}>{content}</span>;
}
