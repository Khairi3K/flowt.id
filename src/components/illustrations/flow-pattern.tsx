export function FlowPattern({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 720 360" fill="none" preserveAspectRatio="none">
      <path d="M-120 70C20 20 88 38 180 88S330 152 410 115 580 28 840 80" stroke="currentColor" strokeWidth="44" opacity=".075" />
      <path d="M-120 160C40 114 108 110 198 158S350 246 440 205 600 110 840 152" stroke="currentColor" strokeWidth="18" opacity=".1" />
      <path d="M-120 250C24 195 116 193 210 242S370 323 470 280 630 205 840 240" stroke="currentColor" strokeWidth="5" opacity=".18" />
    </svg>
  );
}
