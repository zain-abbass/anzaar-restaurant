import type { ReactNode } from 'react';
import { FooterShell, type FooterShellProps } from './FooterShell';
import { HeaderShell, type HeaderShellProps } from './HeaderShell';

export interface PublicLayoutProps {
  readonly headerProps?: HeaderShellProps;
  readonly footerProps?: FooterShellProps;
  readonly children: ReactNode;
}

export function PublicLayout({
  headerProps,
  footerProps,
  children,
}: PublicLayoutProps) {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#080808] text-[#FFFFFF]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[4px] focus:bg-[#D4AF37] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080808]"
      >
        Skip to content
      </a>

      <HeaderShell {...headerProps} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <FooterShell {...footerProps} />
    </div>
  );
}
