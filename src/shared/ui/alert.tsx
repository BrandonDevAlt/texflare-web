import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

interface AlertProps {
  tone: 'error' | 'success' | 'info';
  children: ReactNode;
  className?: string;
}

const toneClasses = {
  error: 'bg-danger-soft text-danger-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
} as const;

const toneIcons = {
  error: CircleAlert,
  success: CircleCheck,
  info: Info,
} as const;

/** Errors are announced right away (`alert`); the rest politely (`status`). */
export function Alert({ tone, children, className }: AlertProps) {
  const Icon = toneIcons[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-[10px] px-3 py-2.5 text-sm',
        toneClasses[tone],
        className,
      )}
      data-tone={tone}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </motion.div>
  );
}
