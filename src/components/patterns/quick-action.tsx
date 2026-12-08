import Link from "next/link";
import type { ReactNode } from "react";
interface QuickActionProps {
  href: string;
  label: string;
  icon: ReactNode;
}
export function QuickAction({ href, label, icon }: QuickActionProps) {
  return (
    <Link
      href={href}
      className="rounded-control text-caption font-caption text-ink hover:bg-canvas focus-visible:outline-focus flex min-w-20 flex-col items-center gap-2 p-2 text-center focus-visible:outline-2"
    >
      <span className="bg-surface-tint text-primary grid size-12 place-items-center rounded-full">
        {icon}
      </span>
      <span className="line-clamp-2">{label}</span>
    </Link>
  );
}
