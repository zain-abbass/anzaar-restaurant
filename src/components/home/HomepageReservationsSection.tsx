import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Container,
  Eyebrow,
  Heading,
  RestaurantImage,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { HOMEPAGE_RESERVATION_MEDIA } from '@/src/data/homepage';

/**
 * Dedicated homepage Table Reservations section linking directly to /reservations
 * and WhatsApp table inquiries, replacing the previous homepage deals banner.
 */
export function HomepageReservationsSection() {
  const { settings, buildDynamicWhatsAppUrl } = useSiteContent();

  const whatsappReserveHref = buildDynamicWhatsAppUrl(
    `Assalam-o-Alaikum ${settings.restaurantName}, I would like to inquire about reserving a table.`
  );

  return (
    <Section id="reservations-showcase" tone="canvas" spacing="xl" bordered>
      <Container width="wide">
        <Surface
          tone="elevated"
          padding="none"
          accentBorder
          className="overflow-hidden"
        >
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="lg:col-span-6">
              <RestaurantImage
                src={HOMEPAGE_RESERVATION_MEDIA.src}
                alt={HOMEPAGE_RESERVATION_MEDIA.alt}
                aspectRatio={HOMEPAGE_RESERVATION_MEDIA.aspectRatio}
                scrim="subtle"
                className="h-full gap-0 [&>div]:h-full [&>div]:rounded-none [&>div]:border-0"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center space-y-5 p-6 sm:space-y-6 sm:p-10 lg:col-span-6 lg:p-14"
            >
              <Eyebrow>TABLE RESERVATIONS · ZELLBURY ROOFTOP</Eyebrow>

              <Heading as="h2" size="display-lg">
                Reserve Your Table at{' '}
                <span className="text-[#D4AF37]">Anzaar</span>
              </Heading>

              <Text variant="lead">
                From intimate booths beneath warm backlit arches to extended
                family tables prepared for celebratory evenings, let our
                hospitality team have your setting ready before you arrive.
              </Text>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-[#34312A] py-3.5 font-sans text-xs text-[#D0CCC4] tabular-figures">
                <span className="inline-flex items-center gap-1.5 text-[#F1CC69]">
                  <Clock className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{settings.hoursRegular}</span>
                </span>
                <span className="text-[#6E685F]" aria-hidden="true">
                  ·
                </span>
                <span>{settings.hoursFriday}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/reservations"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-2.5 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap shrink-0"
                >
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  <span>Reserve a Table</span>
                </Link>

                <a
                  href={whatsappReserveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Inquiry</span>
                </a>
              </div>
            </motion.div>
          </div>
        </Surface>
      </Container>
    </Section>
  );
}
