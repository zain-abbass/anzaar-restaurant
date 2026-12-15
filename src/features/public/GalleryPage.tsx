import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Plus, X } from 'lucide-react';
import {
  Button,
  Container,
  PageHero,
  RestaurantImage,
  Reveal,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { getOptimizedMedia, MEDIA_ASSETS } from '@/src/config/media';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  GALLERY_CATEGORIES,
  type GalleryFilterCategory,
} from '@/src/data/gallery';
import { cn } from '@/src/lib/utils';

const GALLERY_BATCH_SIZE = 12;

/**
 * Dedicated Gallery page (/gallery) presenting categorized Anzaar photography
 * with progressive batch pagination, responsive WebP srcSet loading, and keyboard-accessible lightbox inspection.
 */
export function GalleryPage() {
  const { galleryPhotos } = useSiteContent();
  const [activeFilter, setActiveFilter] = useState<GalleryFilterCategory>('all');
  const [visibleCount, setVisibleCount] = useState<number>(GALLERY_BATCH_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<GalleryFilterCategory, number> = {
      all: galleryPhotos.length,
      interior: 0,
      seating: 0,
      culinary: 0,
      atmosphere: 0,
      celebrations: 0,
      exterior: 0,
    };
    for (const photo of galleryPhotos) {
      counts[photo.category] += 1;
    }
    return counts;
  }, [galleryPhotos]);

  const visiblePhotos = useMemo(() => {
    if (activeFilter === 'all') return galleryPhotos;
    return galleryPhotos.filter((photo) => photo.category === activeFilter);
  }, [activeFilter, galleryPhotos]);

  const paginatedPhotos = useMemo(() => {
    return visiblePhotos.slice(0, visibleCount);
  }, [visiblePhotos, visibleCount]);

  const remainingCount = Math.max(0, visiblePhotos.length - paginatedPhotos.length);

  const handleFilterChange = useCallback((catId: GalleryFilterCategory) => {
    setActiveFilter(catId);
    setVisibleCount(GALLERY_BATCH_SIZE);
    setLightboxIndex(null);
  }, []);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) =>
      Math.min(prev + GALLERY_BATCH_SIZE, visiblePhotos.length)
    );
  }, [visiblePhotos.length]);

  const handleClose = useCallback(() => setLightboxIndex(null), []);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev - 1 + visiblePhotos.length) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev + 1) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') handleClose();
      if (event.key === 'ArrowLeft') handlePrev();
      if (event.key === 'ArrowRight') handleNext();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, handleClose, handlePrev, handleNext]);

  const activePhoto =
    lightboxIndex !== null ? visiblePhotos[lightboxIndex] ?? null : null;
  const resolvedLightboxMedia = getOptimizedMedia(activePhoto?.imageSrc);

  return (
    <>
      <PageHero
        media={MEDIA_ASSETS.atmosphereFoliageCeiling}
        eyebrow={`FOOD · VIEW · VIBES · ${galleryPhotos.length} CURATED PHOTOGRAPHS`}
        title={
          <>
            Anzaar <span className="text-[#D4AF37]">Gallery</span>
          </>
        }
        description="Step inside Zellbury Rooftop — explore our chandelier dining hall, Chesterfield booths, mocktail counter, signature karahis, and evening celebration settings."
      />

      <Section tone="secondary" spacing="xl">
        <Container width="wide">
          <div className="space-y-10">
            <Reveal>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div
                  role="tablist"
                  aria-label="Filter gallery photographs"
                  className="flex flex-wrap items-center gap-2"
                >
                  {GALLERY_CATEGORIES.map((cat) => {
                    const isSelected = activeFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleFilterChange(cat.id)}
                        className={cn(
                          'min-h-[38px] rounded-[4px] border px-4 py-2 font-sans text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-editorial cursor-pointer tabular-figures',
                          isSelected
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                            : 'border-[#34312A] bg-[#181818] text-[#D0CCC4] hover:border-[#D4AF37]/50 hover:text-[#FFFFFF]'
                        )}
                      >
                        {cat.label} ({categoryCounts[cat.id]})
                      </button>
                    );
                  })}
                </div>

                <p className="font-sans text-xs text-[#A39D93] tabular-figures shrink-0">
                  Showing {paginatedPhotos.length} of {visiblePhotos.length}{' '}
                  photographs
                </p>
              </div>
            </Reveal>

            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
              {paginatedPhotos.map((photo, index) => (
                <Reveal key={photo.id} delay={(index % 3) * 0.05}>
                  <Surface
                    tone="card"
                    padding="none"
                    className="group flex flex-col overflow-hidden border-[#34312A] transition-editorial hover:border-[#D4AF37]/65"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`Inspect ${photo.title}`}
                      className="relative block w-full p-3 pb-0 text-left cursor-pointer"
                    >
                      <RestaurantImage
                        src={photo.imageSrc}
                        alt={photo.imageAlt}
                        aspectRatio={photo.aspectRatio}
                        scrim="none"
                        className="gap-0"
                      />
                      <span className="pointer-events-none absolute right-5 top-5 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#080808]/80 text-[#FFFFFF] opacity-90 transition-editorial lg:opacity-0 lg:group-hover:opacity-100">
                        <Expand
                          className="h-4 w-4 text-[#D4AF37]"
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    <div className="space-y-1.5 p-6">
                      <span className="font-sans text-xs font-medium tracking-[0.08em] text-[#D4AF37]">
                        {photo.categoryLabel}
                      </span>
                      <h2 className="font-serif text-xl font-medium text-[#FFFFFF] transition-editorial group-hover:text-[#F1CC69]">
                        {photo.title}
                      </h2>
                      <Text variant="muted">{photo.caption}</Text>
                    </div>
                  </Surface>
                </Reveal>
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="flex flex-col items-center gap-3 border-t border-[#34312A] pt-8">
                <Button
                  variant="secondary"
                  size="lg"
                  className="max-w-full whitespace-normal px-5 text-center sm:px-8"
                  leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  onClick={handleLoadMore}
                >
                  Load More Photographs ({remainingCount} remaining)
                </Button>
                <p className="font-sans text-xs text-[#A39D93] tabular-figures">
                  Displaying {paginatedPhotos.length} of {visiblePhotos.length}{' '}
                  photographs
                </p>
              </div>
            )}
          </div>
        </Container>
      </Section>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#080808]/92 p-3 backdrop-blur-md sm:p-8"
        >
          <div
            className="fixed inset-0"
            onClick={handleClose}
            aria-hidden="true"
          />

          <div className="relative z-10 flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-[#34312A] bg-[#101010] shadow-[0_32px_72px_-20px_rgba(0,0,0,0.95)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#34312A] px-4 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <p className="font-sans text-xs font-medium tracking-[0.12em] text-[#D4AF37]">
                  {activePhoto.categoryLabel}
                </p>
                <h2 className="truncate font-serif text-lg sm:text-xl font-medium text-[#FFFFFF]">
                  {activePhoto.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={handleClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#080808] p-3 sm:p-4">
              <img
                src={resolvedLightboxMedia?.highResSrc ?? activePhoto.imageSrc}
                width={resolvedLightboxMedia?.width}
                height={resolvedLightboxMedia?.height}
                alt={activePhoto.imageAlt}
                decoding="async"
                className="max-h-[54dvh] sm:max-h-[64vh] w-auto max-w-full rounded-[4px] object-contain"
              />

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={handlePrev}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#080808]/85 text-[#FFFFFF] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={handleNext}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#080808]/85 text-[#FFFFFF] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1.5 border-t border-[#34312A] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
              <p className="font-sans text-xs sm:text-sm text-[#D0CCC4]">
                {activePhoto.caption}
              </p>
              <span className="font-sans text-xs text-[#A39D93] tabular-figures shrink-0">
                {(lightboxIndex ?? 0) + 1} / {visiblePhotos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
