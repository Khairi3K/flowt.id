interface EmptyTransactionsIllustrationProps {
  className?: string;
  label?: string;
}
export function EmptyTransactionsIllustration({
  className = "",
  label = "Daftar transaksi masih kosong",
}: EmptyTransactionsIllustrationProps) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 192 144"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M29 35c0-7 5-12 12-12h87c7 0 12 5 12 12v86H41c-7 0-12-5-12-12V35Z"
        fill="var(--color-surface-tint)"
      />
      <path
        d="M48 39h72M48 57h48M48 75h57"
        stroke="var(--color-primary)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M54 103c11-13 22-13 33 0s22 13 33 0"
        stroke="var(--color-primary)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="145" cy="95" r="22" fill="var(--color-accent)" />
      <path
        d="M145 84v22M134 95h22"
        stroke="var(--color-ink)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
