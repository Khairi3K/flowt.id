interface FlowtMascotProps {
  size?: "sm" | "md";
  label?: string;
  className?: string;
}
export function FlowtMascot({
  size = "md",
  label,
  className = "",
}: FlowtMascotProps) {
  const dimension = size === "sm" ? "size-mascot-sm" : "size-mascot-md";
  return (
    <svg
      role={label ? "img" : "presentation"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      viewBox="0 0 96 96"
      className={`${dimension} ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M48 8C31 27 18 43 18 59a30 30 0 0 0 60 0C78 43 65 27 48 8Z"
        fill="var(--color-primary)"
      />
      <path
        d="M30 51c0-9 8-16 18-16s18 7 18 16v8c0 10-8 17-18 17S30 69 30 59v-8Z"
        fill="var(--color-surface)"
      />
      <circle cx="41" cy="53" r="2.5" fill="var(--color-primary)" />
      <circle cx="55" cy="53" r="2.5" fill="var(--color-primary)" />
      <path
        d="M41 63c4 4 10 4 14 0"
        stroke="var(--color-primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M67 27c4 0 7 3 7 7-4 0-7-3-7-7Z" fill="var(--color-accent)" />
    </svg>
  );
}
