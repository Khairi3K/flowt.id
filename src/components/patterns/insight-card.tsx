import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
interface InsightCardProps {
  icon: ReactNode;
  children: ReactNode;
}
export function InsightCard({ icon, children }: InsightCardProps) {
  return (
    <Card tone="tint" className="flex items-start gap-3">
      <span
        className="size-control-md bg-surface text-primary grid shrink-0 place-items-center rounded-full"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="text-body-sm text-ink leading-5">{children}</p>
    </Card>
  );
}
