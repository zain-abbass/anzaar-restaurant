import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/src/lib/utils';

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type HeadingSize =
  | 'display-xl'
  | 'display-lg'
  | 'heading-lg'
  | 'heading-md'
  | 'heading-sm';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  readonly as?: HeadingTag;
  readonly size?: HeadingSize;
  readonly tone?: 'ivory' | 'champagne' | 'soft';
  readonly children: ReactNode;
}

const HEADING_SIZE_CLASSES: Record<HeadingSize, string> = {
  'display-xl':
    'font-serif text-[clamp(2.125rem,5.2vw,4.75rem)] leading-[1.08] tracking-[-0.02em] font-semibold',
  'display-lg':
    'font-serif text-[clamp(1.85rem,3.8vw,3.5rem)] leading-[1.12] tracking-[-0.015em] font-semibold',
  'heading-lg':
    'font-serif text-[clamp(1.625rem,2.6vw,2.375rem)] leading-[1.18] tracking-[-0.01em] font-semibold',
  'heading-md': 'font-serif text-2xl leading-[1.25] tracking-[-0.01em] font-semibold',
  'heading-sm': 'font-serif text-xl leading-[1.3] font-semibold',
};

const TONE_CLASSES: Record<NonNullable<HeadingProps['tone']>, string> = {
  ivory: 'text-[#FFFFFF]',
  champagne: 'text-[#D4AF37]',
  soft: 'text-[#D0CCC4]',
};

export function Heading({
  as: Tag = 'h2',
  size = 'heading-lg',
  tone = 'ivory',
  className,
  children,
  ...props
}: HeadingProps) {
  return (
    <Tag
      className={cn(
        'text-balance',
        HEADING_SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export type TextVariant = 'lead' | 'body' | 'muted' | 'caption';

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  readonly as?: 'p' | 'span' | 'div';
  readonly variant?: TextVariant;
  readonly children: ReactNode;
}

const TEXT_VARIANT_CLASSES: Record<TextVariant, string> = {
  lead: 'font-sans text-[1.0625rem] leading-[1.68] text-[#D0CCC4]',
  body: 'font-sans text-[0.9375rem] leading-[1.68] text-[#D0CCC4]',
  muted: 'font-sans text-[0.875rem] leading-[1.6] text-[#A39D93]',
  caption: 'font-sans text-[0.75rem] leading-[1.5] text-[#A39D93]',
};

export function Text({
  as: Tag = 'p',
  variant = 'body',
  className,
  children,
  ...props
}: TextProps) {
  return (
    <Tag className={cn(TEXT_VARIANT_CLASSES[variant], className)} {...props}>
      {children}
    </Tag>
  );
}

export interface EyebrowProps extends HTMLAttributes<HTMLSpanElement> {
  readonly children: ReactNode;
}

export function Eyebrow({ className, children, ...props }: EyebrowProps) {
  return (
    <span
      className={cn(
        'inline-block font-sans text-xs font-semibold tracking-[0.18em] text-[#D4AF37]',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
