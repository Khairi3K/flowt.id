import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  shape?: "round" | "square";
  children: ReactNode;
}
export function IconButton({
  label,
  shape = "round",
  className = "",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`size-control-md min-h-11 min-w-11 border-line bg-surface text-ink duration-fast hover:bg-canvas focus-visible:outline-focus inline-grid shrink-0 place-items-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${shape === "round" ? "rounded-full" : "rounded-control"} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
