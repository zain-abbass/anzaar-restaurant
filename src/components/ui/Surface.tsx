import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/src/lib/utils';

export type SurfaceTone = 'canvas' | 'secondary' | 'elevated' | 'card' | 'charcoal';
export type SurfacePadding = 'none' | 'sm' | 'md' | 'lg';

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  readonly tone?: SurfaceTone;
  readonly padding?: SurfacePadding;
  readonly accentBorder?: boolean;
  readonly children: ReactNode;
}

const TONE_CLASSES: Record<SurfaceTone, string> = {
  canvas: 'bg-[#080808]',
  secondary: 'bg-[#101010]',
  card: 'bg-[#181818] shadow-[var(--shadow-surface)]',
  charcoal: 'bg-[#181818] shadow-[var(--shadow-surface)]',
  elevated: 'bg-[#202020] shadow-[var(--shadow-elevated)]',
};

const PADDING_CLASSES: Record<SurfacePadding, string> = {
  none: 'p-0',
  sm: 'p-4 sm:p-5',
  md: 'p-4 sm:p-7 lg:p-8',
  lg: 'p-5 sm:p-8 lg:p-10',
};

export function Surface({
  tone = 'card',
  padding = 'md',
  accentBorder = false,
  className,
  children,
  ...props
}: SurfaceProps) {
  return (
    <div
      className={cn(
        'rounded-[6px] border transition-editorial',
        accentBorder
          ? 'border-[rgba(212,175,55,0.42)]'
          : 'border-[#34312A]',
        TONE_CLASSES[tone],
        PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
