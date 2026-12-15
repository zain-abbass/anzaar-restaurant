import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { getOptimizedMedia, type CuratedMediaAsset } from '@/src/config/media';
import { Container } from './Container';
import { Eyebrow, Heading, Text } from './Typography';

export interface PageHeroProps {
  readonly media: CuratedMediaAsset;
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description: string;
  readonly footnote?: string;
  readonly actions?: ReactNode;
  readonly aside?: ReactNode;
}

/**
 * Full-bleed atmospheric hero banner for subpages (/about, /menu, /gallery, /reservations, /contact).
 * Prioritizes background image loading with responsive WebP srcSet, LQIP blur, and accessible dark scrims.
 */
export function PageHero({
  media,
  eyebrow,
  title,
  description,
  footnote,
  actions,
  aside,
}: PageHeroProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const resolved = getOptimizedMedia(media.src);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [media.src]);

  const contentInner = (
    <div
      className={
        aside
          ? 'grid grid-cols-1 items-center gap-8 lg:grid-cols-12'
          : 'max-w-3xl space-y-5'
      }
    >
      <div className={aside ? 'space-y-5 lg:col-span-8' : 'space-y-5'}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading as="h1" size="display-xl">
          {title}
        </Heading>
        <Text variant="lead" className="max-w-2xl">
          {description}
        </Text>
        {footnote && (
          <p className="font-sans text-xs tracking-[0.06em] text-[#A39D93]">
            {footnote}
          </p>
        )}
        {actions && (
          <div className="flex flex-wrap items-center gap-4 pt-1">{actions}</div>
        )}
      </div>

      {aside && <div className="lg:col-span-4">{aside}</div>}
    </div>
  );

  return (
    <section className="relative overflow-hidden border-b border-[#34312A] bg-[#080808] pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-40 lg:pb-20">
      <div className="absolute inset-0 z-0">
        {resolved?.blurDataUrl && !loaded && (
          <img
            src={resolved.blurDataUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl"
          />
        )}
        <img
          ref={imgRef}
          src={resolved?.highResSrc ?? media.src}
          srcSet={resolved?.srcSet}
          sizes="100vw"
          width={media.width}
          height={media.height}
          alt={media.alt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          className="relative z-[1] h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#080808]/95 via-[#080808]/84 to-[#080808]/58"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/72"
        />
      </div>

      <Container width="wide" className="relative z-10">
        {prefersReducedMotion ? (
          contentInner
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {contentInner}
          </motion.div>
        )}
      </Container>
    </section>
  );
}
