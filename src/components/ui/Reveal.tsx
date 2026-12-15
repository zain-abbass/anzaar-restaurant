import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export interface RevealProps {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly yOffset?: number;
  readonly className?: string;
}

/**
 * Lightweight compositor-only scroll-reveal wrapper honoring prefers-reduced-motion.
 */
export function Reveal({
  children,
  delay = 0,
  yOffset = 18,
  className,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
