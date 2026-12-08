import Link from "next/link";
import type { ReactNode } from "react";
interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  leading?: ReactNode;
}
export function SectionHeader({
  title,
  actionLabel,
  actionHref,
  onAction,
  leading,
}: SectionHeaderProps) {
  const action =
    actionLabel && actionHref ? (
      <Link
        href={actionHref}
        className="min-h-control-sm rounded-row text-body-sm font-title text-primary focus-visible:outline-focus inline-flex items-center hover:underline focus-visible:outline-2"
      >
        {actionLabel}
      </Link>
    ) : actionLabel && onAction ? (
      <button
        type="button"
        onClick={onAction}
        className="min-h-control-sm rounded-row text-body-sm font-title text-primary focus-visible:outline-focus hover:underline focus-visible:outline-2"
      >
        {actionLabel}
      </button>
    ) : null;
  return (
    <div className="min-h-control-md flex items-center justify-between gap-4">
      <h2 className="text-h2 font-h2 text-ink flex min-w-0 items-center gap-2">
        {leading}
        {title}
      </h2>
      {action}
    </div>
  );
}
