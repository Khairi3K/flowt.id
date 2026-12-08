import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
interface PromoBannerProps {
  title: string;
  description: string;
  href: string;
  actionLabel: string;
}
export function PromoBanner({
  title,
  description,
  href,
  actionLabel,
}: PromoBannerProps) {
  return (
    <Card tone="tint" className="relative grid gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-title font-title text-ink">{title}</h2>
          <p className="text-body-sm text-muted mt-1">{description}</p>
        </div>
        <Badge variant="new" />
      </div>
      <Link
        href={href}
        className="min-h-control-sm rounded-row font-title text-primary focus-visible:outline-focus inline-flex w-fit items-center gap-2 hover:underline focus-visible:outline-2"
      >
        {actionLabel}
        <ArrowRight className="size-icon-sm" aria-hidden="true" />
      </Link>
    </Card>
  );
}
