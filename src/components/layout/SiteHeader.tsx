import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo, Button, Container } from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { useOrderTray } from '@/src/context/OrderTrayContext';
import { cn } from '@/src/lib/utils';

/**
 * Shared luxury navigation header using React Router routes.
 * Renders transparent over the top fold and solidifies into #080808 on scroll.
 * Shows primary links on lg+ desktop and a top-right hamburger drawer on < lg viewports.
 */
export function SiteHeader() {
  const { totalCount, trayPulseTick, openTray } = useOrderTray();
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTrayPulsing, setIsTrayPulsing] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (trayPulseTick === 0 || prefersReducedMotion) return;
    setIsTrayPulsing(true);
    const timer = window.setTimeout(() => setIsTrayPulsing(false), 300);
    return () => window.clearTimeout(timer);
  }, [trayPulseTick, prefersReducedMotion]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 36);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    function handleBreakpointChange(event: MediaQueryListEvent) {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    }
    if (mediaQuery.matches && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
    mediaQuery.addEventListener('change', handleBreakpointChange);
    return () => mediaQuery.removeEventListener('change', handleBreakpointChange);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setIsMobileMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMobileMenuOpen]);

  const drawerContent = (
    <div
      id="mobile-navigation-drawer"
      aria-label="Mobile navigation panel"
      className="relative z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-[#34312A] bg-[#080808]/98 backdrop-blur-lg sm:max-h-[calc(100dvh-5rem)] lg:hidden"
    >
      <Container width="wide" className="py-5 sm:py-6">
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
          {SITE_CONFIG.routes.public.map((route) => (
            <NavLink
              key={route.key}
              to={route.path}
              end={route.path === '/'}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[46px] items-center justify-between border-b border-[#34312A]/70 py-3 font-serif text-lg sm:text-xl transition-editorial',
                  isActive
                    ? 'text-[#D4AF37]'
                    : 'text-[#FFFFFF] hover:text-[#F1CC69]'
                )
              }
            >
              <span>{route.label}</span>
              <span
                aria-hidden="true"
                className="font-sans text-xs tracking-widest text-[#A39D93]"
              >
                →
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-4 sm:pt-5">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            leftIcon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setIsMobileMenuOpen(false);
              openTray();
            }}
          >
            {totalCount > 0 ? `Order Now (${totalCount})` : 'Order Now'}
          </Button>
        </div>
      </Container>
    </div>
  );

  return (
    <>
      {isMobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#080808]/75 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <header
        ref={headerRef}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
          isScrolled || isMobileMenuOpen
            ? 'border-b border-[#34312A] bg-[#080808]/95 backdrop-blur-md shadow-[0_12px_36px_-18px_rgba(0,0,0,0.92)]'
            : 'border-b border-transparent bg-gradient-to-b from-[#080808]/88 via-[#080808]/45 to-transparent'
        )}
      >
        <Container width="wide">
          <div className="flex h-[72px] sm:h-20 items-center justify-between gap-3 sm:gap-6">
            <Link
              to="/"
              aria-label={SITE_CONFIG.brand.name}
              onClick={() => setIsMobileMenuOpen(false)}
              className="inline-flex min-w-0 items-center whitespace-nowrap shrink-0 transition-editorial hover:opacity-90"
            >
              <BrandLogo variant="dark-surface" size="sm" />
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-7 text-sm font-medium"
            >
              {SITE_CONFIG.routes.public.map((route) => (
                <NavLink
                  key={route.key}
                  to={route.path}
                  end={route.path === '/'}
                  className={({ isActive }) =>
                    cn(
                      'relative py-1 whitespace-nowrap shrink-0 transition-editorial after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:bg-[#D4AF37] after:transition-transform after:duration-200',
                      isActive
                        ? 'text-[#D4AF37] after:scale-x-100'
                        : 'text-[#FFFFFF]/90 hover:text-[#F1CC69] after:scale-x-0 hover:after:scale-x-100'
                    )
                  }
                >
                  {route.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
              <div
                data-order-tray-trigger="true"
                className={cn(
                  'hidden sm:inline-flex transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
                  isTrayPulsing && 'scale-110'
                )}
              >
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openTray();
                  }}
                >
                  {totalCount > 0 ? `Order Now (${totalCount})` : 'Order Now'}
                </Button>
              </div>

              <button
                type="button"
                data-order-tray-trigger="true"
                aria-label={
                  totalCount > 0
                    ? `Open order tray (${totalCount} items)`
                    : 'Open order tray'
                }
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openTray();
                }}
                className={cn(
                  'relative inline-flex h-10 sm:h-11 items-center justify-center gap-1.5 rounded-[4px] border border-[#34312A] bg-[#101010]/95 px-2.5 sm:px-3 text-xs font-semibold text-[#FFFFFF] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#D4AF37]/60 hover:text-[#D4AF37] sm:hidden cursor-pointer shrink-0',
                  isTrayPulsing && 'scale-110 border-[#D4AF37]'
                )}
              >
                <ShoppingBag className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                {totalCount > 0 && (
                  <span className="tabular-figures text-[#F1CC69]">
                    {totalCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className={cn(
                  'relative z-50 inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-[4px] border bg-[#101010]/95 text-[#FFFFFF] transition-editorial lg:hidden cursor-pointer shrink-0',
                  isMobileMenuOpen
                    ? 'border-[#D4AF37] text-[#D4AF37]'
                    : 'border-[#34312A] hover:border-[#D4AF37]/60 hover:text-[#D4AF37]'
                )}
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </Container>

        <AnimatePresence initial={false}>
          {isMobileMenuOpen &&
            (prefersReducedMotion ? (
              drawerContent
            ) : (
              <motion.div
                key="mobile-nav-drawer"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {drawerContent}
              </motion.div>
            ))}
        </AnimatePresence>
      </header>
    </>
  );
}
