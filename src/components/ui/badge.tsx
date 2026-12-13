
import { localizedText } from "@/i18n/inline";import { Crown } from "lucide-react";
import type { ReactNode } from "react";
interface BadgeProps {
  variant?: "new" | "premium" | "status";
  children?: ReactNode;
  className?: string;
  tone?: "default" | "danger";
}
export function Badge({
  variant = "status",
  children,
  className = "",
  tone = "default",
}: BadgeProps) {
  const classes = {
    new: "bg-badge-new-bg text-badge-new",
    premium: "bg-premium-bg text-premium",
    status: "bg-status-bg text-status",
  }[variant];
  return (
    <span
      className={`rounded-pill text-caption font-caption inline-flex min-h-6 items-center gap-1 px-2 ${tone === "danger" ? "bg-danger text-on-primary" : classes} ${className}`}
    >
      {variant === "premium" && (
        <Crown className="size-icon-sm" aria-hidden="true" />
      )}
      {children ??
        (variant === "new"
          ? localizedText("Baru")
          : variant === "premium"
            ? "Premium"
            : "Status")}
    </span>
  );
}
