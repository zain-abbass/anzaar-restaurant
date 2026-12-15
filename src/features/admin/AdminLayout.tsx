import { useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  FolderKanban,
  Globe,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Tag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandLogo, Button, Text } from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { useAdminAuth } from '@/src/context/AdminAuthContext';
import { cn } from '@/src/lib/utils';

const MODULE_ICONS: Record<string, typeof LayoutDashboard> = {
  'admin-dashboard': LayoutDashboard,
  'admin-products': UtensilsCrossed,
  'admin-categories': FolderKanban,
  'admin-deals': Tag,
  'admin-gallery': Images,
  'admin-settings': Settings,
  'admin-seo': Globe,
};

/**
 * Route guard protecting all 7 /admin modules.
 * Unauthenticated, unauthorized, or unconfigured sessions are redirected to /admin/login.
 */
export function AdminGuard({ children }: { readonly children: ReactNode }) {
  const { status } = useAdminAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D0CCC4]">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#34312A] border-t-[#D4AF37]" />
          <Text variant="muted">Verifying Anzaar admin session...</Text>
        </div>
      </div>
    );
  }

  if (status !== 'authenticated') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}

/**
 * Authenticated Admin Shell containing strictly the 7 management modules.
 */
export function AdminLayout() {
  const { admin, signOut } = useAdminAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#080808] text-[#FFFFFF] lg:flex-row">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#34312A] bg-[#101010] lg:flex">
        <div className="border-b border-[#34312A] px-6 py-5">
          <Link to="/admin" className="inline-block">
            <BrandLogo variant="dark-surface" size="sm" />
          </Link>
          <p className="mt-2 font-sans text-[11px] font-medium tracking-[0.14em] text-[#D4AF37] uppercase">
            Admin Console
          </p>
        </div>

        <nav
          aria-label="Admin modules"
          className="flex-1 space-y-1 px-3 py-5"
        >
          {SITE_CONFIG.routes.admin.map((route) => {
            const Icon = MODULE_ICONS[route.key] ?? LayoutDashboard;
            return (
              <NavLink
                key={route.key}
                to={route.path}
                end={route.path === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[42px] items-center gap-3 rounded-[4px] px-3.5 py-2 font-sans text-sm font-medium transition-editorial',
                    isActive
                      ? 'bg-[#D4AF37] text-[#080808]'
                      : 'text-[#D0CCC4] hover:bg-[#181818] hover:text-[#FFFFFF]'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{route.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-4 border-t border-[#34312A] p-5">
          {admin && (
            <div className="space-y-0.5">
              <p className="font-serif text-base font-medium text-[#FFFFFF]">
                {admin.profile.full_name}
              </p>
              <p className="font-sans text-xs text-[#A39D93] truncate">
                {admin.profile.email} · {admin.profile.role}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[4px] border border-[#34312A] bg-[#181818] px-3 py-2 font-sans text-xs font-medium text-[#D0CCC4] transition-editorial hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Customer Website</span>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center text-[#E07670] hover:bg-[#181818] hover:text-[#E07670]"
              leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => void signOut()}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-[#34312A] bg-[#101010] px-4 py-3 lg:hidden">
        <Link to="/admin" className="inline-flex items-center gap-2.5">
          <BrandLogo variant="dark-surface" size="sm" />
        </Link>
        <button
          type="button"
          aria-label={mobileNavOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#FFFFFF]"
        >
          {mobileNavOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {mobileNavOpen && (
        <div className="border-b border-[#34312A] bg-[#101010] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile admin modules" className="space-y-1">
            {SITE_CONFIG.routes.admin.map((route) => {
              const Icon = MODULE_ICONS[route.key] ?? LayoutDashboard;
              return (
                <NavLink
                  key={route.key}
                  to={route.path}
                  end={route.path === '/admin'}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[40px] items-center gap-3 rounded-[4px] px-3 py-2 font-sans text-sm font-medium',
                      isActive
                        ? 'bg-[#D4AF37] text-[#080808]'
                        : 'text-[#D0CCC4] hover:bg-[#181818]'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{route.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-[#34312A] pt-4">
            <Link
              to="/"
              className="font-sans text-xs text-[#D4AF37] hover:underline"
            >
              View Website
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="text-[#E07670]"
              onClick={() => void signOut()}
            >
              Sign Out
            </Button>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
