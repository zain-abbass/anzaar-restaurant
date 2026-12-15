import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Container } from '@/src/components/ui';
import { getOptimizedMedia } from '@/src/config/media';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { HOMEPAGE_HERO_MEDIA } from '@/src/data/homepage';

/**
 * Full-bleed cinematic hero section featuring Anzaar's signature culinary photography.
 * Uses responsive WebP derivatives, LQIP blur placeholder, and priority loading.
 */
export function HeroSection() {
  const { settings } = useSiteContent();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const resolved = getOptimizedMedia(HOMEPAGE_HERO_MEDIA.src);

  useEffect(() => {
    if (
      imgRef.current &&
      imgRef.current.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      setLoaded(true);
    }
  }, []);

  const heroContent = (
    <div className="max-w-2xl space-y-5 sm:space-y-7">
      <p className="font-sans text-[11px] sm:text-xs font-medium tracking-[0.18em] sm:tracking-[0.2em] text-[#D4AF37]">
        {settings.restaurantName.toUpperCase()} · {settings.addressLine.toUpperCase()}
      </p>

      <h1 className="font-serif text-[clamp(2.2rem,5.2vw,4.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFFFFF] text-balance">
        An Extraordinary{' '}
        <span className="text-[#D4AF37]">Dining Experience</span>
      </h1>

      <p className="max-w-xl font-sans text-[0.9375rem] leading-relaxed text-[#D0CCC4] sm:text-lg">
        Discover exceptional flavours, thoughtfully prepared dishes, and moments
        worth sharing above College Road, Daska.
      </p>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
        <Link
          to="/menu"
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] bg-[#D4AF37] px-7 py-3 font-sans text-[0.9375rem] font-semibold tracking-[0.02em] text-[#080808] shadow-[0_10px_28px_-8px_rgba(212,175,55,0.48)] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap shrink-0"
        >
          <span>Explore Our Menu</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <Link
          to="/reservations"
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] border border-[#D4AF37]/50 bg-[#080808]/65 px-7 py-3 font-sans text-[0.9375rem] font-semibold tracking-[0.02em] text-[#FFFFFF] backdrop-blur-sm transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>Reserve a Table</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#FFFFFF]/15 pt-6 text-xs text-[#D0CCC4]">
        <span>{settings.tagline}</span>
        <span aria-hidden="true" className="text-[#D4AF37]">
          ·
        </span>
        <span>Open Daily 12:00 PM – 11:00 PM (Fri 1:30 PM)</span>
        <span aria-hidden="true" className="text-[#D4AF37]">
          ·
        </span>
        <span className="tabular-figures">{settings.phoneDisplay}</span>
      </div>
    </div>
  );

  return (
    <section
      id="hero"
      className="relative flex min-h-[88svh] w-full items-center overflow-hidden bg-[#080808] lg:min-h-[92vh]"
    >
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
          src={resolved?.highResSrc ?? HOMEPAGE_HERO_MEDIA.src}
          srcSet={resolved?.srcSet}
          sizes="100vw"
          width={HOMEPAGE_HERO_MEDIA.width}
          height={HOMEPAGE_HERO_MEDIA.height}
          alt={HOMEPAGE_HERO_MEDIA.alt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          className="relative z-[1] h-full w-full object-cover object-[72%_center] md:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#080808]/92 via-[#080808]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/65"
        />
      </div>

      <Container
        width="wide"
        className="relative z-10 pt-24 pb-14 sm:pt-28 sm:pb-16 lg:pt-36 lg:pb-24"
      >
        {prefersReducedMotion ? (
          heroContent
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            {heroContent}
          </motion.div>
        )}
      </Container>
    </section>
  );
}
