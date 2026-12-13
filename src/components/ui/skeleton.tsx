
import { localizedText } from "@/i18n/inline";interface SkeletonProps {
  variant?: "row" | "card" | "circle";
  className?: string;
  label?: string;
}
const variants = {
  row: "h-4 w-full rounded-row",
  card: "h-28 w-full rounded-card",
  circle: "size-12 rounded-full",
};
export function Skeleton({
  variant = "row",
  className = "",
  label = localizedText("Memuat"),
}: SkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`flowt-skeleton bg-status-bg ${variants[variant]} ${className}`}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}
