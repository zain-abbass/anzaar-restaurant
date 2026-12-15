import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/src/lib/utils';

export type ContainerWidth = 'narrow' | 'default' | 'wide' | 'full';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  readonly width?: ContainerWidth;
  readonly children: ReactNode;
}

const WIDTH_CLASSES: Record<ContainerWidth, string> = {
  narrow: 'max-w-[960px]',
  default: 'max-w-[1200px]',
  wide: 'max-w-[1440px]',
  full: 'max-w-full',
};

export function Container({
  width = 'default',
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-5 sm:px-8 lg:px-12',
        WIDTH_CLASSES[width],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
