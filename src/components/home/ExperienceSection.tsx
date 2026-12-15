import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Container,
  Eyebrow,
  Heading,
  RestaurantImage,
  Section,
  Text,
} from '@/src/components/ui';
import { HOMEPAGE_EXPERIENCE_PHOTOS } from '@/src/data/homepage';

/**
 * Editorial restaurant atmosphere photography preview linking to the full /gallery page.
 */
export function ExperienceSection() {
  return (
    <Section id="experience" tone="secondary" spacing="xl" bordered>
      <Container width="wide">
        <div className="space-y-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="space-y-3 lg:col-span-7">
              <Eyebrow>FOOD · VIEW · VIBES</Eyebrow>
              <Heading as="h2" size="display-lg">
                Inside the <span className="text-[#D4AF37]">Anzaar Experience</span>
              </Heading>
              <Text variant="body" className="max-w-2xl">
                From crystal chandeliers and tufted velvet booths to our fluted
                mocktail counter and gold-embroidered table linens, every space
                at Zellbury Rooftop is arranged for relaxed, memorable dining.
              </Text>
            </div>
            <div className="flex lg:col-span-5 lg:justify-end">
              <Link
                to="/gallery"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold tracking-[0.02em] text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
              >
                <span>View Full Gallery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOMEPAGE_EXPERIENCE_PHOTOS.map((photo, index) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="space-y-3"
              >
                <RestaurantImage
                  src={photo.imageSrc}
                  alt={photo.imageAlt}
                  aspectRatio={photo.aspectRatio}
                  scrim="none"
                />
                <div className="space-y-1 px-1">
                  <h3 className="font-serif text-xl font-medium text-[#FFFFFF]">
                    {photo.title}
                  </h3>
                  <Text variant="muted">{photo.caption}</Text>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
