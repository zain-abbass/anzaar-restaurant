import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/src/lib/utils';

export type SectionTone = 'canvas' | 'secondary' | 'surface' | 'elevated';
export type SectionSpacing = 'none' | 'sm' | 'md' | 'lg' | 'xl';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  readonly tone?: SectionTone;
  readonly spacing?: SectionSpacing;
  readonly bordered?: boolean;
  readonly children: ReactNode;
}

const TONE_CLASSES: Record<SectionTone, string> = {
  canvas: 'bg-[#080808] text-[#FFFFFF]',
  secondary: 'bg-[#101010] text-[#FFFFFF]',
  surface: 'bg-[#101010] text-[#FFFFFF]',
  elevated: 'bg-[#202020] text-[#FFFFFF]',
};

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  none: 'py-0',
  sm: 'py-10 sm:py-14',
  md: 'py-14 sm:py-18',
  lg: 'py-16 sm:py-22',
  xl: 'py-20 sm:py-28',
};

export function Section({
  tone = 'canvas',
  spacing = 'lg',
  bordered = false,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        TONE_CLASSES[tone],
        SPACING_CLASSES[spacing],
        bordered && 'border-y border-[#34312A]',
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
