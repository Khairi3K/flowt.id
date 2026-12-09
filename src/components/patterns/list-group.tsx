import type { ReactNode } from "react";

export function ListGroup({ children, label, className = "" }: { children: ReactNode; label?: string; className?: string }) {
  return <ul aria-label={label} className={`divide-line divide-y overflow-hidden rounded-card border border-line bg-surface p-1 ${className}`}>{children}</ul>;
}
