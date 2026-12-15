import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Clock, MessageCircle, Sparkles } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  Container,
  Eyebrow,
  Heading,
  Reveal,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { getOptimizedMedia } from '@/src/config/media';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { isSafeInternalPath } from '@/src/lib/admin/service';
import { formatDealValidityPeriod } from '@/src/lib/deals/schedule';
import { cn } from '@/src/lib/utils';

/**
 * Dedicated Deals & Offers section displayed near the top of the Menu page,
 * synchronized in real time with Admin Deals & Offers and PKT scheduling.
 */
export function MenuDealsSection() {
  const { hash } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { activeDeals, dealsLoaded, settings, buildDynamicWhatsAppUrl } =
    useSiteContent();

  const targetedDealId = hash.startsWith('#deal-')
    ? hash.slice('#deal-'.length)
    : null;

  useEffect(() => {
    if (!targetedDealId || activeDeals.length === 0) return;
    const targetEl = document.getElementById(`deal-${targetedDealId}`);
    if (!targetEl) return;

    const frameId = window.requestAnimationFrame(() => {
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [targetedDealId, activeDeals.length, prefersReducedMotion]);

  if (!dealsLoaded && activeDeals.length === 0) {
    return null;
  }

  return (
    <Section id="deals-offers" tone="canvas" spacing="lg" bordered>
      <Container width="wide">
        <div className="space-y-8">
          <Reveal>
            <div className="flex flex-col gap-2 border-b border-[#34312A] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <Eyebrow>SEASONAL &amp; HOUSE PROMOTIONS</Eyebrow>
                <Heading as="h2" size="display-lg">
                  Deals &amp; <span className="text-[#D4AF37]">Offers</span>
                </Heading>
              </div>
              {activeDeals.length > 0 && (
                <p className="font-sans text-xs text-[#A39D93] tabular-figures">
                  {activeDeals.length}{' '}
                  {activeDeals.length === 1
                    ? 'Active Offer Available'
                    : 'Active Offers Available'}
                </p>
              )}
            </div>
          </Reveal>

          {activeDeals.length === 0 ? (
            <Surface
              tone="card"
              padding="md"
              className="border-[#34312A] text-center sm:text-left"
            >
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="space-y-1">
                  <p className="font-serif text-xl font-medium text-[#FFFFFF]">
                    No special offers at the moment.
                  </p>
                  <Text variant="muted">
                    Explore our complete à la carte dishes below, or message our
                    team for private group dining arrangements.
                  </Text>
                </div>
                <Link
                  to="/reservations"
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-[4px] border border-[#D4AF37]/45 px-5 py-2 font-sans text-xs font-semibold tracking-[0.04em] text-[#F1CC69] transition-editorial hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap"
                >
                  <span>Reserve a Table</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Surface>
          ) : (
            <div
              className={cn(
                'grid grid-cols-1 gap-6',
                activeDeals.length > 1 && 'lg:grid-cols-2'
              )}
            >
              {activeDeals.map((deal) => {
                const resolvedImg = deal.imageSrc
                  ? getOptimizedMedia(deal.imageSrc)
                  : undefined;
                const validityText = formatDealValidityPeriod(
                  deal.startsAt,
                  deal.expiresAt
                );
                const safeCtaPath = isSafeInternalPath(deal.ctaPath)
                  ? deal.ctaPath
                  : '/reservations';
                const showSecondaryCta = safeCtaPath !== '/menu';
                const isTargeted = targetedDealId === deal.id;
                const isSingle = activeDeals.length === 1;

                return (
                  <Surface
                    key={deal.id}
                    id={`deal-${deal.id}`}
                    tone="elevated"
                    padding="none"
                    className={cn(
                      'group scroll-mt-28 overflow-hidden transition-editorial',
                      isTargeted
                        ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50 shadow-[0_16px_42px_-16px_rgba(212,175,55,0.35)]'
                        : 'border-[#34312A] hover:border-[#D4AF37]/60'
                    )}
                  >
                    <div
                      className={cn(
                        'grid grid-cols-1',
                        isSingle && deal.imageSrc && 'lg:grid-cols-12'
                      )}
                    >
                      {deal.imageSrc ? (
                        <div
                          className={cn(
                            'relative overflow-hidden bg-[#101010]',
                            isSingle
                              ? 'aspect-[16/10] lg:col-span-5 lg:aspect-auto lg:min-h-[320px]'
                              : 'aspect-[16/10]'
                          )}
                        >
                          <img
                            src={resolvedImg?.src ?? deal.imageSrc}
                            srcSet={resolvedImg?.srcSet}
                            sizes={
                              isSingle
                                ? '(max-width: 1024px) 100vw, 42vw'
                                : '(max-width: 1024px) 100vw, 48vw'
                            }
                            width={resolvedImg?.width ?? 1200}
                            height={resolvedImg?.height ?? 750}
                            alt={deal.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transform-none"
                          />
                        </div>
                      ) : null}

                      <div
                        className={cn(
                          'flex flex-col justify-between space-y-5 p-6 sm:p-8',
                          isSingle && deal.imageSrc && 'lg:col-span-7 lg:p-10'
                        )}
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-xs tracking-[0.14em] text-[#D4AF37] uppercase">
                            <Sparkles
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{deal.eyebrow}</span>
                          </div>

                          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFFFFF] leading-tight">
                            {deal.title}
                          </h3>

                          <p className="font-serif text-lg sm:text-xl font-medium text-[#D4AF37]">
                            {deal.headline}
                          </p>

                          {deal.description && (
                            <Text variant="body">{deal.description}</Text>
                          )}

                          <div className="space-y-1.5 border-t border-[#34312A]/80 pt-3 font-sans text-xs text-[#A39D93] tabular-figures">
                            <p className="flex items-center gap-1.5 text-[#D0CCC4]">
                              <Clock
                                className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]"
                                aria-hidden="true"
                              />
                              <span>{validityText}</span>
                            </p>
                            {deal.highlightText && (
                              <p className="text-[#A39D93]">
                                {deal.highlightText}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <a
                            href={buildDynamicWhatsAppUrl(
                              `Assalam-o-Alaikum ${settings.restaurantName}, I would like to inquire about the offer "${deal.title}" (${deal.headline}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-5 py-2 font-sans text-xs sm:text-sm font-semibold text-[#080808] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap"
                          >
                            <MessageCircle
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>Inquire on WhatsApp</span>
                          </a>

                          {showSecondaryCta && (
                            <Link
                              to={safeCtaPath}
                              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-5 py-2 font-sans text-xs sm:text-sm font-semibold text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap"
                            >
                              <span>{deal.ctaLabel || 'Reserve a Table'}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </Surface>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
