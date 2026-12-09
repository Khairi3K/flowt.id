export function FlowtMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 40 40" fill="none">
      <path d="M7 25.5 17 8l7.2 11.4L33 11 22.3 32 17 23.5 7 25.5Z" fill="currentColor" />
      <path d="m17 23.5 7.2-4.1L22.3 32 17 23.5Z" fill="var(--color-surface)" fillOpacity=".68" />
      <path d="M7 25.5 17 23.5 11.6 30 7 25.5Z" fill="var(--color-badge-new)" />
    </svg>
  );
}
