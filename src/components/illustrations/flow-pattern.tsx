export function FlowPattern({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 720 360" fill="none" preserveAspectRatio="xMidYMid slice">
      <path d="M-72 260C83 80 171 356 326 176S565-5 792 105" stroke="currentColor" strokeWidth="44" opacity=".075" />
      <path d="M-60 316C105 118 195 394 348 215S582 30 780 145" stroke="currentColor" strokeWidth="18" opacity=".1" />
      <path d="M-50 350C116 168 206 422 369 255S595 77 780 188" stroke="currentColor" strokeWidth="5" opacity=".18" />
    </svg>
  );
}
