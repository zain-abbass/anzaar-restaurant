import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import {
  Container,
  Eyebrow,
  Heading,
  RestaurantImage,
  Reveal,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { HOMEPAGE_LOCATION_MEDIA } from '@/src/data/homepage';
import { isSafeAssetUrl } from '@/src/lib/admin/service';

/**
 * Location and contact preview section on the Homepage synced with Restaurant Settings.
 */
export function LocationSection() {
  const { settings } = useSiteContent();
  const mapsHref = isSafeAssetUrl(settings.googleMapsUrl)
    ? settings.googleMapsUrl
    : SITE_CONFIG.contact.googleMapsUrl;

  return (
    <Section id="location-contact" tone="canvas" spacing="xl" bordered>
      <Container width="wide">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal className="space-y-7 lg:col-span-6">
            <div className="space-y-3">
              <Eyebrow>VISIT ANZAAR ROOFTOP</Eyebrow>
              <Heading as="h2" size="display-lg">
                Find Us on{' '}
                <span className="text-[#D4AF37]">College Road, Daska</span>
              </Heading>
              <Text variant="body">
                Join us for lunch, evening family dinners, or rooftop
                celebrations. Reserve a table online or reach our reception desk
                directly by phone and WhatsApp.
              </Text>
            </div>

            <Surface tone="card" padding="md" className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                    Address
                  </p>
                  <Text variant="muted">{settings.addressLine}</Text>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                <Phone
                  className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                    Phone &amp; WhatsApp
                  </p>
                  <a
                    href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                    className="font-sans text-sm text-[#D0CCC4] tabular-figures transition-editorial hover:text-[#D4AF37]"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                <Clock
                  className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                    Opening Hours
                  </p>
                  <Text variant="muted">{settings.hoursRegular}</Text>
                  <Text variant="muted">{settings.hoursFriday}</Text>
                </div>
              </div>
            </Surface>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-2.5 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap shrink-0"
              >
                <span>Contact &amp; Inquiries</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Open in Google Maps</span>
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <RestaurantImage
              src={HOMEPAGE_LOCATION_MEDIA.src}
              alt={HOMEPAGE_LOCATION_MEDIA.alt}
              aspectRatio={HOMEPAGE_LOCATION_MEDIA.aspectRatio}
              scrim="none"
              caption={`${settings.restaurantName} · ${settings.addressLine}`}
            />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
