import type { HTMLAttributes } from 'react';
import { cn } from '@/src/lib/utils';

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  readonly tone?: 'subtle' | 'default' | 'champagne';
}

const TONE_CLASSES: Record<NonNullable<DividerProps['tone']>, string> = {
  subtle: 'border-[#34312A]/80',
  default: 'border-[#34312A]',
  champagne: 'border-[rgba(212,175,55,0.42)]',
};

export function Divider({
  tone = 'default',
  className,
  ...props
}: DividerProps) {
  return (
    <hr
      className={cn('w-full border-0 border-t', TONE_CLASSES[tone], className)}
      {...props}
    />
  );
}
