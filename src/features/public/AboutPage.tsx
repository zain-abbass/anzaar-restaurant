import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  Container,
  Eyebrow,
  Heading,
  PageHero,
  RestaurantImage,
  Reveal,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { MEDIA_ASSETS } from '@/src/config/media';
import { SITE_CONFIG } from '@/src/config/site';

const DINING_SPACES = [
  {
    id: 'space-dome-hall',
    title: 'Main Dining Hall',
    subtitle: 'Dome Pendants & Chandelier Seating',
    description:
      'Designed around fluted brass-toned columns, warm indirect ceiling lighting, and generous tables suited for family dinners and formal gatherings.',
    imageSrc: MEDIA_ASSETS.interiorDomeVista.src,
    imageAlt: MEDIA_ASSETS.interiorDomeVista.alt,
  },
  {
    id: 'space-corner-booths',
    title: 'Tufted Booths & Lounge',
    subtitle: 'Channel-Tufted Banquettes & Private Corners',
    description:
      'Intimate tufted booth seating paired with terrazzo tables and backlit marble paneling for relaxed evening dining.',
    imageSrc: MEDIA_ASSETS.seatingBlackTuftedBooth.src,
    imageAlt: MEDIA_ASSETS.seatingBlackTuftedBooth.alt,
  },
  {
    id: 'space-bar',
    title: 'Mocktail & Espresso Bar',
    subtitle: 'Handcrafted Refreshments & Late Coffee',
    description:
      'Our fluted black-and-brass beverage counter serves chilled mocktails alongside fresh espresso and coffee service throughout rooftop hours.',
    imageSrc: MEDIA_ASSETS.barWideArch.src,
    imageAlt: MEDIA_ASSETS.barWideArch.alt,
  },
] as const;

const CULINARY_PILLARS = [
  {
    icon: Flame,
    title: 'Live Hearth & Charcoal Craft',
    description:
      'Traditional Pakistani karahis and handis are simmered to order alongside live charcoal skewers including Chicken Malai Boti, Zafrani Boti, and Mutton Seekh Kabab.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Continental, Wok & Stone Oven',
    description:
      'Beyond Pakistani classics, our kitchen prepares chargrilled chicken steaks, creamy fettuccine Alfredo, Szechuan wok dishes, smashed beef burgers, and stone-baked pizzas.',
  },
  {
    icon: Sparkles,
    title: 'Food · View · Vibes',
    description:
      'Perched atop Zellbury on College Road, Anzaar blends attentive table service, gold-embroidered linen details, and welcoming evening atmosphere in Daska.',
  },
] as const;

/**
 * Dedicated About page (/about) presenting Anzaar Restaurant's rooftop identity,
 * culinary breadth, and verified dining spaces.
 */
export function AboutPage() {
  return (
    <>
      <PageHero
        media={MEDIA_ASSETS.interiorTwinArches}
        eyebrow="OUR STORY · ZELLBURY ROOFTOP, DASKA"
        title={
          <>
            Elevated Rooftop Dining in the Heart of{' '}
            <span className="text-[#D4AF37]">Daska</span>
          </>
        }
        description="Anzaar Restaurant brings together unhurried family hospitality, refined interior architecture, and a 120-dish multi-cuisine kitchen above College Road."
        footnote="Food · View · Vibes — Authentic iron-karahi and live charcoal BBQ balanced with Continental steaks, wok plates, and stone-baked pizzas."
        actions={
          <>
            <Link
              to="/menu"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-2.5 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap shrink-0"
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/reservations"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-[#080808]/60 px-6 py-2.5 font-sans text-sm font-semibold text-[#FFFFFF] backdrop-blur-sm transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0"
            >
              <span>Reserve a Table</span>
            </Link>
          </>
        }
        aside={
          <RestaurantImage
            src={MEDIA_ASSETS.aboutMarbleLounge.src}
            alt={MEDIA_ASSETS.aboutMarbleLounge.alt}
            aspectRatio={MEDIA_ASSETS.aboutMarbleLounge.aspectRatio}
            scrim="none"
            caption={SITE_CONFIG.contact.addressLine}
            priority
          />
        }
      />

      <Section tone="secondary" spacing="xl" bordered>
        <Container width="wide">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <Reveal>
                <div className="max-w-2xl space-y-3">
                  <Eyebrow>CULINARY PHILOSOPHY</Eyebrow>
                  <Heading as="h2" size="display-lg">
                    Crafted Across{' '}
                    <span className="text-[#D4AF37]">Distinct Kitchens</span>
                  </Heading>
                  <Text variant="body">
                    Every dish on our 18-category menu is prepared to order,
                    uniting regional flavors with contemporary dining
                    presentation.
                  </Text>
                </div>
              </Reveal>

              <div className="space-y-4">
                {CULINARY_PILLARS.map((pillar, index) => {
                  const Icon = pillar.icon;
                  return (
                    <Reveal key={pillar.title} delay={index * 0.06}>
                      <Surface
                        tone="card"
                        padding="md"
                        className="flex items-start gap-4 transition-editorial hover:border-[#D4AF37]/55"
                      >
                        <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#D4AF37]/40 bg-[#101010] text-[#D4AF37]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5">
                          <h3 className="font-serif text-xl font-medium text-[#FFFFFF]">
                            {pillar.title}
                          </h3>
                          <Text variant="muted">{pillar.description}</Text>
                        </div>
                      </Surface>
                    </Reveal>
                  );
                })}
              </div>
            </div>

            <Reveal delay={0.08} className="lg:col-span-5">
              <RestaurantImage
                src={MEDIA_ASSETS.foodOverheadTableSpread.src}
                alt={MEDIA_ASSETS.foodOverheadTableSpread.alt}
                aspectRatio={MEDIA_ASSETS.foodOverheadTableSpread.aspectRatio}
                scrim="none"
                caption="Stone-baked pizza, wok chowmein, Continental steaks, and signature table service"
              />
            </Reveal>
          </div>
        </Container>
      </Section>

      <Section tone="canvas" spacing="xl" bordered>
        <Container width="wide">
          <div className="space-y-12">
            <Reveal>
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl space-y-3">
                  <Eyebrow>OUR SPACES</Eyebrow>
                  <Heading as="h2" size="display-lg">
                    Designed for Comfort &amp;{' '}
                    <span className="text-[#D4AF37]">Celebration</span>
                  </Heading>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-[#D4AF37] transition-editorial hover:text-[#F1CC69] shrink-0"
                >
                  <span>Browse Full Photo Gallery</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {DINING_SPACES.map((space, index) => (
                <Reveal key={space.id} delay={index * 0.06}>
                  <Surface
                    tone="card"
                    padding="none"
                    className="group flex h-full flex-col overflow-hidden transition-editorial hover:border-[#D4AF37]/60"
                  >
                    <div className="p-3 pb-0">
                      <RestaurantImage
                        src={space.imageSrc}
                        alt={space.imageAlt}
                        aspectRatio="4:3"
                        scrim="none"
                        className="gap-0"
                      />
                    </div>
                    <div className="space-y-2.5 p-6">
                      <span className="font-sans text-xs font-medium tracking-[0.08em] text-[#D4AF37]">
                        {space.subtitle}
                      </span>
                      <h3 className="font-serif text-2xl font-medium text-[#FFFFFF] transition-editorial group-hover:text-[#F1CC69]">
                        {space.title}
                      </h3>
                      <Text variant="muted">{space.description}</Text>
                    </div>
                  </Surface>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="secondary" spacing="lg">
        <Container width="wide">
          <Reveal>
            <Surface
              tone="elevated"
              padding="lg"
              accentBorder
              className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <RestaurantImage
                  src={MEDIA_ASSETS.atmosphereTable16Detail.src}
                  alt={MEDIA_ASSETS.atmosphereTable16Detail.alt}
                  aspectRatio={MEDIA_ASSETS.atmosphereTable16Detail.aspectRatio}
                  scrim="none"
                />
              </div>
              <div className="space-y-5 lg:col-span-8">
                <Eyebrow>JOIN US THIS EVENING</Eyebrow>
                <Heading as="h2" size="heading-lg">
                  Every Detail Prepared for Your Table
                </Heading>
                <Text variant="body">
                  Whether planning an intimate family dinner or a celebratory
                  evening gathering, our rooftop team is ready to host you daily
                  on College Road.
                </Text>
                <div className="flex flex-wrap gap-4 pt-1">
                  <Link
                    to="/reservations"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-2.5 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:-translate-y-0.5 hover:bg-[#F1CC69] whitespace-nowrap"
                  >
                    <span>Book a Table</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 px-6 py-2.5 font-sans text-sm font-semibold text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap"
                  >
                    <span>Directions &amp; Hours</span>
                  </Link>
                </div>
              </div>
            </Surface>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
