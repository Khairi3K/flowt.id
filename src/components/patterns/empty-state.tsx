import { useId, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyTransactionsIllustration } from "@/components/illustrations/empty-transactions";
interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  href?: string;
  illustration?: ReactNode;
}
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  href,
  illustration,
}: EmptyStateProps) {
  const headingId = useId();
  return (
    <section
      className="grid justify-items-center gap-4 py-8 text-center"
      aria-labelledby={headingId}
    >
      {illustration ?? <EmptyTransactionsIllustration className="h-36 w-44" />}
      <div className="grid gap-2">
        <h2 id={headingId} className="text-h2 font-h2 text-ink">
          {title}
        </h2>
        <p className="text-body-sm text-muted max-w-sm">{description}</p>
      </div>
      {actionLabel &&
        (href ? (
          <Button asChild>
            <Link href={href}>{actionLabel}</Link>
          </Button>
        ) : onAction ? (
          <Button onClick={onAction}>{actionLabel}</Button>
        ) : null)}
    </section>
  );
}
