import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Context line under the value. */
  children?: ReactNode;
  /** The highlighted card (net profit). */
  featured?: boolean;
  iconClassName?: string;
  sparkline?: readonly number[];
}

export function Sparkline({ points }: { points: readonly number[] }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const path = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * 96;
      const y = 30 - ((point - min) / span) * 26;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg
      aria-hidden="true"
      width="96"
      height="34"
      viewBox="0 0 96 34"
      className="text-primary"
    >
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  children,
  featured = false,
  iconClassName,
  sparkline,
}: KpiCardProps) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      <Card
        className={cn(
          'flex flex-col gap-3 px-6 py-5 transition-shadow hover:shadow-md',
          featured &&
            'border-primary/40 bg-primary text-primary-foreground dark:bg-secondary dark:text-secondary-foreground',
        )}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold">{label}</h2>
          <span
            aria-hidden="true"
            className={cn(
              'grid size-[34px] place-items-center rounded-[10px]',
              iconClassName ?? 'bg-secondary text-primary',
              featured && 'bg-white/15 text-current',
            )}
          >
            <Icon className="size-[18px]" />
          </span>
        </div>
        <p className="font-display text-[34px] leading-[38px] font-extrabold tabular-nums">
          {value}
        </p>
        <div className="flex items-end justify-between gap-2 text-xs">
          <div
            className={cn(
              'flex flex-col gap-1',
              !featured && 'text-muted-foreground',
            )}
          >
            {children}
          </div>
          {sparkline ? <Sparkline points={sparkline} /> : null}
        </div>
      </Card>
    </motion.div>
  );
}

/** Sign and arrow in addition to color. */
export function Delta({ value }: { value: number }) {
  const positive = value >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <Badge tone={positive ? 'success' : 'danger'}>
      <Icon aria-hidden="true" className="size-3" />
      {positive ? '+' : ''}
      {value.toFixed(1)}%
    </Badge>
  );
}
