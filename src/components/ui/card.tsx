import type { HTMLAttributes, ReactNode } from "react";
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: "default" | "muted" | "tint";
  padding?: "sm" | "md";
  children: ReactNode;
}
const tones = {
  default: "bg-surface",
  muted: "bg-surface-muted",
  tint: "bg-surface-tint",
};
const paddings = { sm: "p-3", md: "p-4" };
export function Card({
  tone = "default",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-card border border-line shadow-card ${tones[tone]} ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
