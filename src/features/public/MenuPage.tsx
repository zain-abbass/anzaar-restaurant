import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Button,
  Container,
  Heading,
  PageHero,
  RestaurantImage,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { MenuDealsSection } from '@/src/components/menu/MenuDealsSection';
import { BRAND_IDENTITY } from '@/src/config/brand';
import { getOptimizedMedia, MEDIA_ASSETS } from '@/src/config/media';
import { useOrderTray } from '@/src/context/OrderTrayContext';
import { useSiteContent } from '@/src/context/SiteContentContext';
import type { OfficialMenuItem } from '@/src/data/menu';
import { cn, formatCurrencyPkr } from '@/src/lib/utils';

/**
 * Dedicated Menu page (/menu) showcasing Anzaar Restaurant's complete
 * 18-category, 120-item menu in PKR with live category filtering, search,
 * sticky single-row category bar, Deals & Offers tab, and shared Order Tray integration.
 */
export function MenuPage() {
  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const initialCategory =
    searchParams.get('category') ??
    (hash.startsWith('#deal-') ? 'deals' : 'all');
  const initialQuery = searchParams.get('q') ?? '';
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const showcaseAnchorRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const { quantitiesById, totalCount, addToTray, openTray } = useOrderTray();
  const { categories, menuItems, activeDeals, settings } = useSiteContent();

  const updateScrollAffordance = useCallback(() => {
    const el = tablistRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramQuery = searchParams.get('q');
    if (paramQuery !== null) {
      setSearchQuery(paramQuery);
    }
    if (paramCat) {
      setActiveCategory(paramCat);
    } else if (hash.startsWith('#deal-')) {
      setActiveCategory('deals');
    } else {
      setActiveCategory('all');
    }
  }, [searchParams, hash]);

  useEffect(() => {
    updateScrollAffordance();
    const el = tablistRef.current;
    if (!el) return;

    const handleResize = () => updateScrollAffordance();
    window.addEventListener('resize', handleResize);
    el.addEventListener('scroll', updateScrollAffordance, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      el.removeEventListener('scroll', updateScrollAffordance);
    };
  }, [categories.length, activeDeals.length, updateScrollAffordance]);

  useEffect(() => {
    const container = tablistRef.current;
    if (!container) return;
    const selectedTab = container.querySelector<HTMLElement>(
      '[aria-selected="true"]'
    );
    if (!selectedTab) return;

    const targetLeft =
      selectedTab.offsetLeft -
      container.clientWidth / 2 +
      selectedTab.offsetWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [activeCategory, prefersReducedMotion]);

  function scrollTabsBy(delta: number) {
    const el = tablistRef.current;
    if (!el) return;
    el.scrollBy({
      left: delta,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function handleSelectCategory(categoryId: string) {
    setActiveCategory(categoryId);
    if (categoryId === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: categoryId }, { replace: true });
    }

    const anchor = showcaseAnchorRef.current;
    if (anchor) {
      const headerOffset = window.innerWidth >= 640 ? 136 : 124;
      const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > anchorTop - headerOffset) {
        window.scrollTo({
          top: Math.max(0, anchorTop - headerOffset),
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.categoryId === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        String(item.menuNumber) === normalizedQuery.replace(/^#/, '')
      );
    });
  }, [activeCategory, menuItems, normalizedQuery]);

  const groupedCategories = useMemo(() => {
    return categories
      .map((category) => ({
        ...category,
        items: filteredItems.filter((item) => item.categoryId === category.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredItems]);

  function toOrderable(item: OfficialMenuItem) {
    return {
      id: item.id,
      name: item.name,
      pricePkr: item.pricePkr,
      categoryLabel: item.categoryLabel,
      portionNote: item.portionNote,
      imageSrc: item.imageSrc,
      imageAlt: item.imageAlt,
    };
  }

  return (
    <>
      <PageHero
        media={MEDIA_ASSETS.seatingCurvedSetting}
        eyebrow={`OFFICIAL MENU · ${categories.length} CATEGORIES · ${menuItems.length} DISHES`}
        title={
          <>
            The <span className="text-[#D4AF37]">Anzaar</span> Menu
          </>
        }
        description="From smoky charcoal BBQ and iron-karahi specialties to Continental steaks, Chinese wok plates, and stone-baked pizzas — prepared fresh to order."
        footnote={settings.pricingPolicyNote || BRAND_IDENTITY.pricingPolicyNote}
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<ShoppingBag className="h-4 w-4" aria-hidden="true" />}
            onClick={openTray}
          >
            {totalCount > 0
              ? `Open Order Tray (${totalCount})`
              : 'Open Order Tray'}
          </Button>
        }
        aside={
          <div className="mx-auto w-full max-w-[230px] lg:ml-auto lg:mr-0">
            <RestaurantImage
              src={MEDIA_ASSETS.brandMenuBookCover.src}
              alt={MEDIA_ASSETS.brandMenuBookCover.alt}
              aspectRatio={MEDIA_ASSETS.brandMenuBookCover.aspectRatio}
              scrim="none"
              priority
            />
          </div>
        }
      />

      <Section tone="secondary" spacing="sm" className="border-b border-[#34312A]/60">
        <Container width="wide">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39D93]"
                aria-hidden="true"
              />
              <input
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setSearchQuery(nextValue);
                  if (activeCategory === 'deals' && nextValue.trim().length > 0) {
                    handleSelectCategory('all');
                  }
                }}
                placeholder="Search dishes, karahi, steaks, or #number..."
                aria-label="Search menu dishes"
                className="min-h-[44px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] pl-10 pr-10 py-2 font-sans text-sm text-[#FFFFFF] placeholder:text-[#A39D93] transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A39D93] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="font-sans text-xs text-[#A39D93] tabular-figures">
              {activeCategory === 'deals'
                ? `Showing ${activeDeals.length} ${activeDeals.length === 1 ? 'active offer' : 'active offers'}`
                : `Showing ${filteredItems.length} of ${menuItems.length} dishes`}
            </p>
          </div>
        </Container>
      </Section>

      <div
        data-menu-category-bar="true"
        className="sticky top-[72px] sm:top-20 z-30 border-b border-[#34312A] bg-[#101010]/95 py-1.5 sm:py-2.5 backdrop-blur-md shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)]"
      >
        <Container width="wide">
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            {canScrollLeft && (
              <button
                type="button"
                aria-label="Scroll categories left"
                onClick={() => scrollTabsBy(-260)}
                className="hidden sm:inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37]/60 hover:text-[#F1CC69] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div
              ref={tablistRef}
              role="tablist"
              aria-label="Filter menu by category"
              className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                onClick={() => handleSelectCategory('all')}
                className={cn(
                  'min-h-[34px] sm:min-h-[38px] shrink-0 rounded-[4px] border px-3 sm:px-3.5 py-1 sm:py-1.5 font-sans text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-editorial cursor-pointer',
                  activeCategory === 'all'
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                    : 'border-[#34312A] bg-[#181818] text-[#D0CCC4] hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]'
                )}
              >
                All Categories
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'deals'}
                onClick={() => {
                  setSearchQuery('');
                  handleSelectCategory('deals');
                }}
                className={cn(
                  'min-h-[34px] sm:min-h-[38px] shrink-0 rounded-[4px] border px-3 sm:px-3.5 py-1 sm:py-1.5 font-sans text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-editorial cursor-pointer',
                  activeCategory === 'deals'
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                    : 'border-[#34312A] bg-[#181818] text-[#D0CCC4] hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]'
                )}
              >
                {activeDeals.length > 0
                  ? `Deals & Offers (${activeDeals.length})`
                  : 'Deals & Offers'}
              </button>

              {categories.map((category) => {
                const isSelected = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(category.id)}
                    className={cn(
                      'min-h-[34px] sm:min-h-[38px] shrink-0 rounded-[4px] border px-3 sm:px-3.5 py-1 sm:py-1.5 font-sans text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-editorial cursor-pointer',
                      isSelected
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                        : 'border-[#34312A] bg-[#181818] text-[#D0CCC4] hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]'
                    )}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>

            {canScrollRight && (
              <button
                type="button"
                aria-label="Scroll categories right"
                onClick={() => scrollTabsBy(260)}
                className="hidden sm:inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37]/60 hover:text-[#F1CC69] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </Container>
      </div>

      <div ref={showcaseAnchorRef} />

      <AnimatePresence mode="wait" initial={false}>
        {activeCategory === 'deals' ? (
          <motion.div
            key="deals"
            data-menu-showcase="deals"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <MenuDealsSection />
          </motion.div>
        ) : (
          <motion.div
            key={activeCategory}
            data-menu-showcase={activeCategory}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <Section tone="canvas" spacing="xl">
              <Container width="wide">
                {groupedCategories.length === 0 ? (
                  <Surface tone="card" padding="lg" className="space-y-4 text-center">
                    <Heading as="h2" size="heading-lg">
                      No matching dishes found
                    </Heading>
                    <Text variant="muted">
                      Try clearing your search filter or switching back to all menu
                      categories.
                    </Text>
                    <div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSearchQuery('');
                          handleSelectCategory('all');
                        }}
                      >
                        Reset Menu Filters
                      </Button>
                    </div>
                  </Surface>
                ) : (
                  <div className="space-y-14">
                    {groupedCategories.map((group) => {
                      const resolvedCover = getOptimizedMedia(group.coverImageSrc);

                      return (
                        <div key={group.id} className="render-auto space-y-6">
                          <div className="flex flex-col gap-4 border-b border-[#34312A] pb-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex items-center gap-4">
                              {group.coverImageSrc && (
                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[6px] border border-[#34312A] bg-[#101010]">
                                  <img
                                    src={resolvedCover?.src ?? group.coverImageSrc}
                                    srcSet={resolvedCover?.srcSet}
                                    sizes="56px"
                                    width={resolvedCover?.width ?? 56}
                                    height={resolvedCover?.height ?? 56}
                                    alt={group.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              )}
                              <div className="space-y-1">
                                <span className="font-sans text-xs font-medium tracking-[0.14em] text-[#D4AF37]">
                                  {group.itemRange}
                                </span>
                                <h2 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
                                  {group.name}
                                </h2>
                                <Text variant="muted">{group.subtitle}</Text>
                              </div>
                            </div>
                            <span className="font-sans text-xs text-[#A39D93] tabular-figures shrink-0">
                              {group.items.length}{' '}
                              {group.items.length === 1 ? 'Selection' : 'Selections'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {group.items.map((item, idx) => {
                              const qty = quantitiesById[item.id] ?? 0;
                              const resolvedItemImg = getOptimizedMedia(item.imageSrc);

                              return (
                                <motion.div
                                  key={item.id}
                                  initial={
                                    prefersReducedMotion
                                      ? false
                                      : { opacity: 0, y: 8 }
                                  }
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={
                                    prefersReducedMotion
                                      ? { duration: 0 }
                                      : {
                                          duration: 0.22,
                                          delay: Math.min(idx * 0.025, 0.18),
                                          ease: [0.16, 1, 0.3, 1],
                                        }
                                  }
                                >
                                  <Surface
                                    tone="card"
                                    padding="md"
                                    className="group flex h-full flex-col justify-between gap-4 border-[#34312A] transition-editorial hover:border-[#D4AF37]/55"
                                  >
                                    <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                                      <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
                                        {item.imageSrc && (
                                          <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-[6px] border border-[#34312A] bg-[#101010]">
                                            <img
                                              src={resolvedItemImg?.src ?? item.imageSrc}
                                              srcSet={resolvedItemImg?.srcSet}
                                              sizes="80px"
                                              width={resolvedItemImg?.width ?? 80}
                                              height={resolvedItemImg?.height ?? 80}
                                              alt={item.imageAlt ?? item.name}
                                              loading="lazy"
                                              decoding="async"
                                              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transform-none"
                                            />
                                          </div>
                                        )}
                                        <div className="min-w-0 flex-1 space-y-1.5">
                                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="font-sans text-xs text-[#A39D93] tabular-figures">
                                              #{item.menuNumber}
                                            </span>
                                            <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#FFFFFF]">
                                              {item.name}
                                            </h3>
                                            {item.featuredLabel && (
                                              <span className="font-sans text-[11px] font-medium tracking-[0.06em] text-[#D4AF37]">
                                                · {item.featuredLabel}
                                              </span>
                                            )}
                                          </div>
                                          <p className="font-sans text-sm leading-relaxed text-[#D0CCC4]">
                                            {item.description}
                                          </p>
                                          {item.portionNote && (
                                            <p className="font-sans text-xs text-[#A39D93] tabular-figures">
                                              {item.portionNote}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#34312A]/70 pt-3 sm:flex-col sm:items-end sm:gap-2 sm:border-t-0 sm:pt-0">
                                        <span className="font-serif text-xl font-bold text-[#D4AF37] tabular-figures">
                                          {formatCurrencyPkr(item.pricePkr)}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) =>
                                            addToTray(toOrderable(item), e.currentTarget)
                                          }
                                          className={cn(
                                            'inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-[4px] border px-3.5 sm:px-3 py-1.5 font-sans text-xs font-semibold transition-editorial cursor-pointer whitespace-nowrap',
                                            qty > 0
                                              ? 'border-[#D4AF37] bg-[#202020] text-[#F1CC69]'
                                              : 'border-[#D4AF37]/50 bg-[#D4AF37] text-[#080808] hover:bg-[#F1CC69]'
                                          )}
                                        >
                                          {qty > 0 ? (
                                            <>
                                              <Check
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                              />
                                              <span>Added ({qty})</span>
                                            </>
                                          ) : (
                                            <>
                                              <Plus
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                              />
                                              <span>Add</span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  </Surface>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Container>
            </Section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
