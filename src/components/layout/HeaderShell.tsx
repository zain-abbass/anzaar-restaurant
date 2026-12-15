import type { ReactNode } from 'react';
import { BrandLogo, Container } from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { cn } from '@/src/lib/utils';

export interface HeaderShellProps {
  readonly brandLabel?: string;
  readonly useLogoMark?: boolean;
  readonly navigation?: ReactNode;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function HeaderShell({
  brandLabel = SITE_CONFIG.brand.shortName,
  useLogoMark = true,
  navigation,
  action,
  className,
}: HeaderShellProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 border-b border-[#34312A] bg-[#080808]/95 backdrop-blur-sm',
        className
      )}
    >
      <Container width="wide">
        <div className="flex h-18 items-center justify-between gap-8">
          <a
            href="/"
            aria-label={SITE_CONFIG.brand.name}
            className="inline-flex items-center whitespace-nowrap shrink-0 transition-editorial hover:opacity-90"
          >
            {useLogoMark ? (
              <BrandLogo variant="dark-surface" size="sm" />
            ) : (
              <span className="font-serif text-2xl font-semibold tracking-[0.04em] text-[#FFFFFF] hover:text-[#D4AF37]">
                {brandLabel}
              </span>
            )}
          </a>

          {navigation && (
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-8 text-sm text-[#D0CCC4]"
            >
              {navigation}
            </nav>
          )}

          {action && <div className="flex items-center shrink-0">{action}</div>}
        </div>
      </Container>
    </header>
  );
}
