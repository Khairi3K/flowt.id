import Link from "next/link";
import type { ReactNode } from "react";
interface ActionCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
}
export function ActionCard({
  title,
  description,
  icon,
  href,
  onClick,
}: ActionCardProps) {
  const content = (
    <>
      <span className="min-w-0 flex-1">
        <span className="text-title font-title text-ink block">{title}</span>
        <span className="text-body-sm text-muted mt-1 block">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="rounded-panel bg-surface-tint text-primary grid size-14 shrink-0 place-items-center"
      >
        {icon}
      </span>
    </>
  );
  const style =
    "flex min-h-28 items-center gap-4 rounded-card bg-surface p-4 shadow-card transition-colors duration-fast hover:bg-canvas focus-visible:outline-2 focus-visible:outline-focus";
  if (href)
    return (
      <Link href={href} className={style}>
        {content}
      </Link>
    );
  if (onClick)
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${style} w-full text-left`}
      >
        {content}
      </button>
    );
  return <div className={style}>{content}</div>;
}
