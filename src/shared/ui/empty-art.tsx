/** A spool of thread with a loose end; used by empty states. */
export function EmptyArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 72"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <rect x="22" y="10" width="36" height="8" rx="2" />
      <rect x="22" y="54" width="36" height="8" rx="2" />
      <rect x="26" y="18" width="28" height="36" className="fill-muted" />
      <path d="M26 26l28 6M26 34l28 6M26 42l28 6" strokeDasharray="3 4" />
      <path d="M54 46c10 2 14 10 22 8s6-12 14-10" strokeDasharray="2 5" />
    </svg>
  );
}
