import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useOrderTray } from '@/src/context/OrderTrayContext';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  DEAL_NOTIFICATION_DELAY_MS,
  recordDealNotificationShown,
  shouldShowDealNotification,
} from '@/src/lib/deals/schedule';

function isInteractiveFormFocused(): boolean {
  if (typeof document === 'undefined') return false;
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  const tag = active.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  return active.isContentEditable;
}

/**
 * Unobtrusive black-and-gold promotional toast shown at most once per
 * browsing session and once every 24 hours for a live scheduled deal.
 */
export function DealNotificationBanner() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { isOpen: isOrderTrayOpen } = useOrderTray();
  const { activeDeals } = useSiteContent();

  const [visibleDealId, setVisibleDealId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const visibleDeal =
    visibleDealId && !dismissed
      ? (activeDeals.find((d) => d.id === visibleDealId) ?? null)
      : null;

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    setVisibleDealId(null);
  }, []);

  // Close automatically if checkout drawer opens or user navigates to admin.
  useEffect(() => {
    if (visibleDeal && (isOrderTrayOpen || pathname.startsWith('/admin'))) {
      setVisibleDealId(null);
    }
  }, [isOrderTrayOpen, pathname, visibleDeal]);

  // Schedule dwell check (17s target inside 15-20s window) with strict guards.
  useEffect(() => {
    if (dismissed || visibleDealId) return;
    if (pathname.startsWith('/admin')) return;
    if (activeDeals.length === 0) return;
    if (!shouldShowDealNotification()) return;

    let retryIntervalId: number | null = null;

    const tryPresentOffer = () => {
      if (pathname.startsWith('/admin')) return true;
      if (!shouldShowDealNotification()) return true;
      if (isOrderTrayOpen || isInteractiveFormFocused()) {
        return false;
      }

      const candidate = activeDeals[0];
      if (!candidate) return true;

      recordDealNotificationShown(candidate.id);
      setVisibleDealId(candidate.id);
      return true;
    };

    const delayId = window.setTimeout(() => {
      const shown = tryPresentOffer();
      if (!shown && retryIntervalId === null) {
        retryIntervalId = window.setInterval(() => {
          if (tryPresentOffer() && retryIntervalId !== null) {
            window.clearInterval(retryIntervalId);
            retryIntervalId = null;
          }
        }, 3_000);
      }
    }, DEAL_NOTIFICATION_DELAY_MS);

    return () => {
      window.clearTimeout(delayId);
      if (retryIntervalId !== null) {
        window.clearInterval(retryIntervalId);
      }
    };
  }, [activeDeals, dismissed, isOrderTrayOpen, pathname, visibleDealId]);

  useEffect(() => {
    if (!visibleDeal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDismiss, visibleDeal]);

  return (
    <AnimatePresence>
      {visibleDeal && (
        <motion.aside
          key={visibleDeal.id}
          role="region"
          aria-label="Special Offer Notification"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
          }
          className="fixed bottom-[4.5rem] left-4 right-4 z-40 sm:bottom-7 sm:left-7 sm:right-auto sm:w-full sm:max-w-sm"
        >
          <div className="relative overflow-hidden rounded-[6px] border border-[#D4AF37]/45 bg-[#101010]/95 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.92)] backdrop-blur-md">
            <div
              className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-transparent"
              aria-hidden="true"
            />

            <div className="space-y-3 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-1.5 font-sans text-[11px] font-medium tracking-[0.14em] text-[#D4AF37] uppercase">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{visibleDeal.eyebrow}</span>
                </div>

                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Close promotional offer"
                  className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] text-[#A39D93] transition-editorial hover:bg-[#1C1C1C] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-xl font-semibold text-[#FFFFFF] leading-snug">
                  {visibleDeal.title}
                </h3>
                <p className="font-sans text-xs font-medium text-[#F1CC69]">
                  {visibleDeal.headline}
                </p>
                {visibleDeal.description && (
                  <p className="line-clamp-2 font-sans text-xs leading-relaxed text-[#D0CCC4]">
                    {visibleDeal.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <Link
                  to={`/menu?category=deals#deal-${visibleDeal.id}`}
                  onClick={handleDismiss}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#D4AF37] px-4 py-2 font-sans text-xs font-semibold text-[#080808] transition-editorial hover:bg-[#F1CC69] whitespace-nowrap"
                >
                  <span>View Offer</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[4px] border border-[#34312A] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] transition-editorial hover:border-[#A39D93] hover:text-[#FFFFFF] cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
