import Link from "next/link";
import { ArrowLeft, Ellipsis } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
interface PageHeaderProps {
  variant: "hero" | "back" | "tabs";
  title: string;
  action?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  tabs?: readonly { value: string; label: string }[];
  tabValue?: string;
  onTabChange?: (value: string) => void;
}
export function PageHeader({
  variant,
  title,
  action,
  backHref = "/home",
  onBack,
  tabs,
  tabValue,
  onTabChange,
}: PageHeaderProps) {
  if (variant === "hero")
    return (
      <header className="bg-primary text-on-primary flex min-h-16 items-center justify-between gap-4 px-5 py-3">
        <h1 className="text-h1 font-h1 text-on-primary">{title}</h1>
        {action}
      </header>
    );
  if (variant === "back")
    return (
      <header className="bg-surface grid min-h-14 grid-cols-3 items-center gap-2 px-4">
        <span>
          {onBack ? (
            <IconButton label="Kembali" onClick={onBack} className="border-0">
              <ArrowLeft className="size-icon-md" aria-hidden="true" />
            </IconButton>
          ) : (
            <Link
              href={backHref}
              aria-label="Kembali"
              className="size-control-md min-h-11 min-w-11 text-ink hover:bg-canvas focus-visible:outline-focus grid place-items-center rounded-full focus-visible:outline-2"
            >
              <ArrowLeft className="size-icon-md" aria-hidden="true" />
            </Link>
          )}
        </span>
        <h1 className="text-title font-title text-ink text-center">{title}</h1>
        <span className="justify-self-end">
          {action ?? (
            <IconButton label="Menu lainnya" className="border-0">
              <Ellipsis className="size-icon-md" aria-hidden="true" />
            </IconButton>
          )}
        </span>
      </header>
    );
  const first = tabs?.[0]?.value ?? "manual";
  return (
    <header className="bg-primary text-on-primary px-4 pb-3">
      <div className="flex min-h-14 items-center justify-between gap-3">
        <Link
          href={backHref}
          aria-label="Kembali"
          className="size-control-md min-h-11 min-w-11 text-on-primary focus-visible:outline-focus grid place-items-center rounded-full focus-visible:outline-2"
        >
          <ArrowLeft className="size-icon-md" aria-hidden="true" />
        </Link>
        <h1 className="text-title font-title">{title}</h1>
        {action ?? (
          <IconButton
            label="Menu lainnya"
            className="text-on-primary hover:bg-primary-strong border-0 bg-transparent"
          >
            <Ellipsis className="size-icon-md" aria-hidden="true" />
          </IconButton>
        )}
      </div>
      {tabs && (
        <div role="group" aria-label="Jenis transaksi" className="bg-primary rounded-pill mx-auto flex w-fit max-w-full gap-1 p-1">
          {tabs.map((tab) => {
            const active = (tabValue ?? first) === tab.value;
            return <button key={tab.value} type="button" aria-pressed={active} onClick={() => onTabChange?.(tab.value)} className={`rounded-pill text-body-sm font-title min-h-control-sm px-4 ${active ? "bg-surface text-primary" : "text-on-primary"}`}>{tab.label}</button>;
          })}
        </div>
      )}
    </header>
  );
}
