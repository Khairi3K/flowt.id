import type { ReactNode } from "react";
interface CoachmarkProps {
  children: ReactNode;
  placement?: "top" | "bottom";
  className?: string;
}
export function Coachmark({
  children,
  placement = "top",
  className = "",
}: CoachmarkProps) {
  return (
    <div
      role="note"
      className={`rounded-control bg-premium-bg text-body-sm text-premium shadow-popover relative max-w-xs px-4 py-3 ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`bg-premium-bg absolute left-5 size-3 rotate-45 ${placement === "top" ? "-bottom-1.5" : "-top-1.5"}`}
      />
    </div>
  );
}
