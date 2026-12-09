import { Slot, Slottable } from "@radix-ui/react-slot";
import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  "primary" | "outline" | "dark" | "danger" | "accent" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";
const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-strong",
  outline: "border border-line bg-surface text-ink hover:bg-canvas",
  dark: "bg-premium-bg text-premium hover:opacity-90",
  danger: "bg-danger text-on-primary hover:opacity-90",
  accent: "bg-primary text-on-primary hover:bg-primary-strong",
  ghost: "bg-transparent text-primary hover:bg-surface-tint",
  link: "h-auto min-h-11 rounded-row px-0 text-primary underline-offset-4 hover:underline",
};
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-control-sm px-3 text-body-sm",
  md: "min-h-control-md px-4 text-body",
  lg: "min-h-control-lg px-5 text-title",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  asChild?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  asChild = false,
  leftIcon,
  rightIcon,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const state = disabled || loading;
  const sharedClass = `flowt-button inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-title transition-[background-color,color,border-color,opacity,transform] duration-fast ease-flowt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size]} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`;
  if (asChild) {
    return (
      <Slot
        {...props}
        aria-disabled={state || undefined}
        aria-busy={loading || undefined}
        className={`${sharedClass} ${state ? "pointer-events-none opacity-50" : ""}`}
      >
        {loading ? (
          <LoaderCircle
            className="size-icon-md animate-spin"
            aria-hidden="true"
          />
        ) : (
          leftIcon
        )}
        <Slottable>{children}</Slottable>
        {!loading && rightIcon}
      </Slot>
    );
  }
  return (
    <button
      type={props.type ?? "button"}
      {...props}
      disabled={state}
      aria-busy={loading || undefined}
      className={sharedClass}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading ? (
          <LoaderCircle
            className="size-icon-md animate-spin"
            aria-hidden="true"
          />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </span>
    </button>
  );
}
