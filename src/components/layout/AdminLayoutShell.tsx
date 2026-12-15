import type { ReactNode } from 'react';
import { cn } from '@/src/lib/utils';

export interface AdminLayoutShellProps {
  readonly sidebar?: ReactNode;
  readonly topBar?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

export function AdminLayoutShell({
  sidebar,
  topBar,
  children,
  className,
}: AdminLayoutShellProps) {
  return (
    <div className={cn('flex min-h-screen bg-[#080808] text-[#FFFFFF]', className)}>
      {sidebar && (
        <aside
          aria-label="Admin navigation"
          className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[#34312A] bg-[#101010]"
        >
          {sidebar}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {topBar && (
          <header className="border-b border-[#34312A] bg-[#080808] px-6 py-4">
            {topBar}
          </header>
        )}
        <main className="flex-1 p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
