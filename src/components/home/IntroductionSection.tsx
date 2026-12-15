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
import { HOMEPAGE_INTRO_MEDIA } from '@/src/data/homepage';

/**
 * Short editorial restaurant introduction preview linking to /about.
 */
export function IntroductionSection() {
  return (
    <Section id="introduction" tone="secondary" spacing="xl" bordered>
      <Container width="wide">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 lg:col-span-5"
          >
            <Eyebrow>ZELLBURY ROOFTOP · DASKA</Eyebrow>
            <Heading as="h2" size="display-lg">
              Where Culinary Craft Meets{' '}
              <span className="text-[#D4AF37]">Evening Hospitality</span>
            </Heading>
            <Text variant="lead">
              Perched at Zellbury Rooftop on College Road, Anzaar Restaurant
              brings together open-flame Pakistani karahis, charcoal-grilled
              BBQ, Continental steaks, and stone-baked pizzas under one roof.
            </Text>
            <Text variant="body">
              Designed for unhurried family dinners, evening get-togethers, and
              private celebrations, every table pairs warm golden ambiance with
              dishes prepared fresh to order.
            </Text>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold tracking-[0.02em] text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
              >
                <span>Our Story &amp; Spaces</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <RestaurantImage
              src={HOMEPAGE_INTRO_MEDIA.src}
              alt={HOMEPAGE_INTRO_MEDIA.alt}
              aspectRatio={HOMEPAGE_INTRO_MEDIA.aspectRatio}
              scrim="none"
              caption="Amber Lattice Booths & Greenery · Zellbury Rooftop, College Road, Daska"
            />
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
