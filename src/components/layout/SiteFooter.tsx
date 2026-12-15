import { Link } from 'react-router-dom';
import { Instagram, Facebook, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo, Container, Divider, Text } from '@/src/components/ui';
import { SITE_CONFIG } from '@/src/config/site';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { isSafeAssetUrl } from '@/src/lib/admin/service';

/**
 * Shared multi-column luxury footer with React Router links and live settings across all 6 pages.
 */
export function SiteFooter() {
  const currentYear = new Date().getFullYear();
  const { settings, buildDynamicWhatsAppUrl } = useSiteContent();

  const instagramHref = isSafeAssetUrl(settings.instagramUrl)
    ? settings.instagramUrl
    : SITE_CONFIG.social.instagram;
  const facebookHref = isSafeAssetUrl(settings.facebookUrl)
    ? settings.facebookUrl
    : SITE_CONFIG.social.facebook;

  return (
    <footer className="bg-[#080808] text-[#D0CCC4]">
      <Divider tone="champagne" />
      <Container width="wide" className="pt-14 pb-24 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <Link
              to="/"
              aria-label={settings.restaurantName}
              className="inline-block transition-editorial hover:opacity-90"
            >
              <BrandLogo variant="dark-surface" size="md" />
            </Link>
            <Text variant="muted" className="max-w-xs">
              Contemporary rooftop dining in Daska pairing Pakistani karahi and
              charcoal BBQ with Continental steaks, stone-baked pizzas, and
              evening hospitality.
            </Text>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${settings.restaurantName} on Instagram`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#101010] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${settings.restaurantName} on Facebook`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#101010] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={buildDynamicWhatsAppUrl(
                  `Assalam-o-Alaikum ${settings.restaurantName}, I would like to reserve a table or order.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message ${settings.restaurantName} on WhatsApp`}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-[#101010] px-3.5 text-xs font-medium text-[#FFFFFF] transition-editorial hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
              Explore
            </h2>
            <ul className="space-y-2.5 text-sm">
              {SITE_CONFIG.routes.public.map((route) => (
                <li key={route.key}>
                  <Link
                    to={route.path}
                    className="text-[#A39D93] transition-editorial hover:text-[#D4AF37]"
                  >
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
              Visit &amp; Contact
            </h2>
            <ul className="space-y-3 text-sm text-[#D0CCC4]">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <span>{settings.addressLine}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <a
                  href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                  className="tabular-figures transition-editorial hover:text-[#D4AF37]"
                >
                  {settings.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
              Opening Hours
            </h2>
            <div className="space-y-2 text-sm text-[#D0CCC4]">
              <p>{settings.hoursRegular}</p>
              <p>{settings.hoursFriday}</p>
              <p className="pt-2 text-xs text-[#A39D93]">
                {settings.pricingPolicyNote}
              </p>
            </div>
          </div>
        </div>

        <Divider tone="subtle" className="my-10" />

        <div className="flex flex-col gap-3 text-xs text-[#A39D93] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-figures">
            © {currentYear} {settings.restaurantName}. All rights reserved.
          </p>
          <p>{settings.tagline}</p>
        </div>
      </Container>
    </footer>
  );
}
