import type { ReactNode } from 'react';
import { BrandLogo, Container, Divider, Text } from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { cn } from '@/src/lib/utils';

export interface FooterShellProps {
  readonly leftSlot?: ReactNode;
  readonly rightSlot?: ReactNode;
  readonly className?: string;
}

export function FooterShell({
  leftSlot,
  rightSlot,
  className,
}: FooterShellProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={cn('bg-[#080808] text-[#A39D93]', className)}>
      <Divider tone="default" />
      <Container width="wide" className="py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <BrandLogo variant="dark-surface" size="sm" />
            {leftSlot ?? (
              <Text variant="caption">
                {SITE_CONFIG.contact.addressLine} · {SITE_CONFIG.contact.phoneDisplay} ·{' '}
                {SITE_CONFIG.contact.hours}
              </Text>
            )}
          </div>

          <div className="flex items-center gap-6">
            {rightSlot ?? (
              <Text variant="caption" className="tabular-figures">
                © {currentYear} {SITE_CONFIG.brand.name}
              </Text>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
