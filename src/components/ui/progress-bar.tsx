interface ProgressBarProps {
  value: number;
  label: string;
  showValue?: boolean;
  className?: string;
}
export function ProgressBar({
  value,
  label,
  showValue = false,
  className = "",
}: ProgressBarProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;
  const progress = Math.min(100, safeValue);
  const tone =
    safeValue > 100
      ? "bg-danger"
      : safeValue >= 80
        ? "bg-warning"
        : "bg-primary";
  return (
    <div className={`grid gap-2 ${className}`}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-valuetext={`${Math.round(safeValue)}%`}
        className="rounded-pill bg-line h-3 overflow-hidden"
      >
        <div
          className={`rounded-pill duration-base ease-flowt h-full transition-[width,background-color] ${tone}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {showValue && (
        <span className="text-body-sm text-muted tabular-nums">
          {Math.round(safeValue)}%
        </span>
      )}
    </div>
  );
}
