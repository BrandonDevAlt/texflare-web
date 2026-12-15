import { cn } from '../lib/cn';

/**
 * Texflare mark: a "T" sewn in running stitch. Decorative; the name next to
 * it carries the meaning.
 */
export function LogoMark({
  className,
  animated = false,
}: {
  className?: string;
  /** The stitches run along the T (loading screens). */
  animated?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={cn('size-8 shrink-0', className)}
    >
      <rect width="32" height="32" rx="6" className="fill-flare" />
      <path
        d="M8 10.5h16M16 10.5V25"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="5 3.4"
        className={cn('text-flare-foreground', animated && 'logo-stitch')}
      />
    </svg>
  );
}
