import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/src/config/site';
import { cn } from '@/src/lib/utils';

export type BrandLogoVariant = 'dark-surface' | 'light-surface';
export type BrandLogoSize = 'sm' | 'md' | 'lg';

export interface BrandLogoProps {
  readonly variant?: BrandLogoVariant;
  readonly size?: BrandLogoSize;
  readonly src?: string | null;
  readonly alt?: string;
  readonly showWordmark?: boolean;
  readonly className?: string;
}

const FLAME_SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-8 sm:h-9 w-auto',
  md: 'h-11 w-auto',
  lg: 'h-16 w-auto',
};

const LIGHT_WORDMARK_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-8 w-auto',
  md: 'h-10 w-auto',
  lg: 'h-14 w-auto',
};

const DEFAULT_SOURCES: Record<BrandLogoVariant, string> = {
  'dark-surface': '/optimized/anzaar-flame-emblem-256.webp',
  'light-surface': '/images/branding/logo-light.svg',
};

export function BrandLogo({
  variant = 'dark-surface',
  size = 'md',
  src,
  alt = SITE_CONFIG.brand.name,
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = src === undefined ? DEFAULT_SOURCES[variant] : src;

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return (
      <span
        className={cn(
          'inline-flex items-baseline gap-2 font-serif text-2xl font-semibold tracking-[0.06em] whitespace-nowrap shrink-0',
          variant === 'dark-surface' ? 'text-[#FFFFFF]' : 'text-[#080808]',
          className
        )}
      >
        <span>ANZAAR</span>
        <span className="font-sans text-[10px] font-medium tracking-[0.2em] text-[#D4AF37]">
          ZELLBURY ROOFTOP
        </span>
      </span>
    );
  }

  if (variant === 'light-surface') {
    return (
      <img
        src={resolvedSrc}
        alt={alt}
        width={280}
        height={56}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={cn(
          'block object-contain select-none shrink-0',
          LIGHT_WORDMARK_CLASSES[size],
          className
        )}
      />
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5 sm:gap-3 shrink-0', className)}>
      <img
        src={resolvedSrc}
        alt={alt}
        width={256}
        height={379}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={cn(
          'block object-contain select-none shrink-0',
          FLAME_SIZE_CLASSES[size]
        )}
      />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-serif font-semibold tracking-[0.1em] text-[#FFFFFF] whitespace-nowrap',
              size === 'sm'
                ? 'text-[1.15rem] sm:text-[1.45rem]'
                : 'text-[1.45rem]'
            )}
          >
            ANZAAR
          </span>
          <span
            className={cn(
              'mt-1 font-sans font-semibold text-[#D4AF37] whitespace-nowrap',
              size === 'sm'
                ? 'text-[7.5px] sm:text-[9px] tracking-[0.12em] sm:tracking-[0.22em]'
                : 'text-[9px] tracking-[0.22em]'
            )}
          >
            ZELLBURY ROOFTOP · DASKA
          </span>
        </span>
      )}
    </span>
  );
}
