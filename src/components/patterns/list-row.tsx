import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  href,
  onClick,
  className = "",
}: ListRowProps) {
  const content = (
    <>
      <span className="size-control-md grid shrink-0 place-items-center">
        {leading}
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-body font-title text-ink block truncate">
          {title}
        </span>
        {subtitle && (
          <span className="text-body-sm text-muted mt-1 block truncate">
            {subtitle}
          </span>
        )}
      </span>
      <span className="ml-auto shrink-0">
        {trailing ??
          (href ? (
            <ChevronRight
              className="size-icon-md text-muted"
              aria-hidden="true"
            />
          ) : null)}
      </span>
    </>
  );
  const style = `flowt-interactive flex min-h-16 items-center gap-3 border-b border-line py-3 ${className}`;
  if (href)
    return (
      <Link
        href={href}
        className={`${style} hover:bg-canvas focus-visible:outline-focus focus-visible:outline-2`}
      >
        {content}
      </Link>
    );
  if (onClick)
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${style} hover:bg-canvas focus-visible:outline-focus w-full text-left focus-visible:outline-2`}
      >
        {content}
      </button>
    );
  return <div className={style}>{content}</div>;
}
