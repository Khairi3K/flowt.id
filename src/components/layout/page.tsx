import type { ReactNode } from "react";

export function Page({
  children,
  width = "wide",
  className = "",
}: {
  children: ReactNode;
  width?: "wide" | "focus";
  className?: string;
}) {
  return <main className={`flowt-page flowt-page--${width} w-full min-w-0 ${className}`}>{children}</main>;
}

export function Section({
  children,
  title,
  description,
  action,
  className = "",
}: {
  children: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flowt-section ${className}`}>
      {(title || description || action) && (
        <header className="flex min-w-0 items-end justify-between gap-4">
          <div className="min-w-0">
            {title && <h2 className="text-h2 font-h2 text-ink">{title}</h2>}
            {description && <p className="text-body-sm text-muted">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
