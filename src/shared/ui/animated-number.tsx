import { animate, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  /** Formats the current frame; for money pass an integer-cents formatter. */
  format: (current: number) => string;
  durationSeconds?: number;
}

/**
 * Counts up to `value` the first time it enters the viewport and tweens
 * between later values. Same idea as React Bits' CountUp, kept small and
 * strict-TypeScript clean. `MotionConfig reducedMotion` is honored by motion.
 */
export function AnimatedNumber({
  value,
  format,
  durationSeconds = 0.9,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const [current, setCurrent] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!visible) return undefined;
    const controls = animate(from.current, value, {
      duration: durationSeconds,
      ease: 'easeOut',
      onUpdate: (latest) => {
        from.current = latest;
        setCurrent(latest);
      },
    });
    return () => controls.stop();
  }, [visible, value, durationSeconds]);

  return (
    <span ref={ref} aria-label={format(value)}>
      <span aria-hidden="true">{format(current)}</span>
    </span>
  );
}
