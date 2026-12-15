import { SITE_CONFIG } from './site';
import { getPublicEnvConfig } from './env';

export interface SeoPageMetadata {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath?: string;
  readonly ogType?: 'website' | 'article';
  readonly noIndex?: boolean;
}

export interface RouteSeoDefault {
  readonly path: string;
  readonly label: string;
  readonly shortName: string;
  readonly defaultTitle: string;
  readonly defaultDescription: string;
  readonly defaultKeywords: string;
  readonly defaultImage: string;
}

export const ROUTE_SEO_DEFAULTS: readonly RouteSeoDefault[] = [
  {
    path: '/',
    label: 'Home (/)',
    shortName: 'Home',
    defaultTitle: 'Anzaar Restaurant Daska | Official Website, Menu & Reservations',
    defaultDescription:
      'Official website of Anzaar Restaurant at Zellbury Rooftop, College Road, Daska. Explore the menu of Anzaar, Pakistani karahi, charcoal BBQ, steaks, deals, and table reservations.',
    defaultKeywords:
      'Anzaar Restaurant, Anzaar Restaurant Daska, Anzaar Daska, menu of Anzaar, Anzaar rooftop restaurant, Zellbury Rooftop Daska, best restaurant in Daska',
    defaultImage:
      '/assets/aistudio/Steaming_Grilled_Fish_on_Golden_Tray_79849f9f.webp',
  },
  {
    path: '/menu',
    label: 'Menu (/menu)',
    shortName: 'Menu',
    defaultTitle: 'Menu of Anzaar Restaurant Daska | Prices, BBQ, Karahi & Deals',
    defaultDescription:
      'Explore the complete official menu of Anzaar Restaurant Daska with PKR prices — Pakistani karahi, charcoal BBQ, steaks, pasta, stone-baked pizzas, burgers, mocktails & live deals.',
    defaultKeywords:
      'menu of Anzaar, Anzaar menu, Anzaar Restaurant menu, Anzaar Daska menu prices, Anzaar karahi menu, Anzaar BBQ menu, Anzaar pizza menu, Anzaar deals',
    defaultImage: '/optimized/seating-curved-setting-1440.webp',
  },
  {
    path: '/reservations',
    label: 'Reservations (/reservations)',
    shortName: 'Reservations',
    defaultTitle: 'Table Reservations & Booking | Anzaar Restaurant Daska',
    defaultDescription:
      'Book a table at Anzaar Restaurant Daska (Zellbury Rooftop, College Road) for family dinners, rooftop seating, birthdays, and private celebrations.',
    defaultKeywords:
      'Anzaar reservations, Anzaar Restaurant table booking, book table Anzaar Daska, Anzaar family dinner reservation, Anzaar Zellbury Rooftop booking',
    defaultImage: '/optimized/seating-center-aisle-1440.webp',
  },
  {
    path: '/about',
    label: 'About (/about)',
    shortName: 'About',
    defaultTitle: 'About Anzaar Restaurant Daska | Zellbury Rooftop Dining',
    defaultDescription:
      'Learn about Anzaar Restaurant at Zellbury Rooftop, College Road, Daska — our chandelier dining hall, Chesterfield lounge booths, mocktail bar, and multi-cuisine kitchens.',
    defaultKeywords:
      'about Anzaar Restaurant, Anzaar Daska interior, Zellbury Rooftop Daska, Anzaar dining hall, Anzaar rooftop ambiance',
    defaultImage: '/optimized/interior-twin-arches-1440.webp',
  },
  {
    path: '/gallery',
    label: 'Gallery (/gallery)',
    shortName: 'Gallery',
    defaultTitle: 'Gallery & Dining Hall Photos | Anzaar Restaurant Daska',
    defaultDescription:
      'Browse photos of Anzaar Restaurant in Daska, featuring our chandelier dining hall, tufted booths, mocktail bar, celebration setups, and signature dishes.',
    defaultKeywords:
      'Anzaar Restaurant photos, Anzaar Daska gallery, Anzaar interior pictures, Anzaar food photography, Zellbury Rooftop photos',
    defaultImage: '/optimized/atmosphere-foliage-ceiling-1440.webp',
  },
  {
    path: '/contact',
    label: 'Contact (/contact)',
    shortName: 'Contact',
    defaultTitle: 'Contact, Phone Number, Hours & Location | Anzaar Restaurant Daska',
    defaultDescription:
      'Contact Anzaar Restaurant at Zellbury Rooftop, College Road, Daska. Call +92 331 4333355, check daily opening hours, or get Google Maps directions.',
    defaultKeywords:
      'Anzaar Restaurant contact, Anzaar Daska phone number, Anzaar Restaurant location, Anzaar College Road Daska address, Anzaar opening hours',
    defaultImage: '/optimized/atmosphere-hospitality-service-1440.webp',
  },
];

export const DEFAULT_SEO: SeoPageMetadata = {
  title: ROUTE_SEO_DEFAULTS[0].defaultTitle,
  description: ROUTE_SEO_DEFAULTS[0].defaultDescription,
  canonicalPath: '/',
  ogType: 'website',
  noIndex: false,
};

export function getDefaultRouteSeo(path: string): RouteSeoDefault {
  return (
    ROUTE_SEO_DEFAULTS.find((route) => route.path === path) ??
    ROUTE_SEO_DEFAULTS[0]
  );
}

export function buildPageTitle(pageTitle?: string): string {
  if (!pageTitle || pageTitle.trim().length === 0) {
    return DEFAULT_SEO.title;
  }
  const trimmed = pageTitle.trim();
  if (trimmed.includes(SITE_CONFIG.brand.name)) {
    return trimmed;
  }
  return `${trimmed} | ${SITE_CONFIG.brand.name}`;
}

export function buildCanonicalUrl(path = '/'): string {
  const { siteUrl } = getPublicEnvConfig();
  const normalizedBase = siteUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function buildAbsoluteAssetUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  return buildCanonicalUrl(pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`);
}

export function createPageSeo(overrides: Partial<SeoPageMetadata>): SeoPageMetadata {
  return {
    title: buildPageTitle(overrides.title),
    description: overrides.description ?? DEFAULT_SEO.description,
    canonicalPath: overrides.canonicalPath ?? DEFAULT_SEO.canonicalPath,
    ogType: overrides.ogType ?? DEFAULT_SEO.ogType,
    noIndex: overrides.noIndex ?? DEFAULT_SEO.noIndex,
  };
}

function getWebPageSchemaType(path: string): string {
  switch (path) {
    case '/about':
      return 'AboutPage';
    case '/gallery':
      return 'ImageGallery';
    case '/contact':
      return 'ContactPage';
    default:
      return 'WebPage';
  }
}

export function buildRestaurantJsonLd(params?: {
  readonly routePath?: string;
  readonly pageTitle?: string;
  readonly pageDescription?: string;
  readonly restaurantName?: string;
  readonly addressLine?: string;
  readonly phoneDisplay?: string;
  readonly email?: string;
  readonly instagramUrl?: string;
  readonly facebookUrl?: string;
  readonly imageUrl?: string;
}) {
  const name = params?.restaurantName || SITE_CONFIG.brand.name;
  const addressLine = params?.addressLine || SITE_CONFIG.contact.addressLine;
  const telephone = params?.phoneDisplay || SITE_CONFIG.contact.phoneDisplay;
  const email = params?.email || SITE_CONFIG.contact.email;
  const routePath = params?.routePath || '/';
  const routeSeo = getDefaultRouteSeo(routePath);
  const canonicalHomeUrl = buildCanonicalUrl('/');
  const canonicalPageUrl = buildCanonicalUrl(
    routeSeo.path === routePath ? routePath : '/'
  );
  const resolvedImageUrl = buildAbsoluteAssetUrl(
    params?.imageUrl ||
      '/assets/aistudio/Steaming_Grilled_Fish_on_Golden_Tray_79849f9f.webp'
  );
  const sameAs = [
    params?.instagramUrl || SITE_CONFIG.social.instagram,
    params?.facebookUrl || SITE_CONFIG.social.facebook,
  ].filter((url) => /^https?:\/\//i.test(url));

  const breadcrumbItems =
    routeSeo.path === '/'
      ? [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: canonicalHomeUrl,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: canonicalHomeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: routeSeo.shortName,
            item: canonicalPageUrl,
          },
        ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Restaurant',
        '@id': `${canonicalHomeUrl}#restaurant`,
        name,
        url: canonicalHomeUrl,
        image: resolvedImageUrl,
        description: DEFAULT_SEO.description,
        telephone,
        email,
        currenciesAccepted: 'PKR',
        priceRange: 'PKR 450 – 5,500',
        servesCuisine: [
          'Pakistani',
          'Charcoal BBQ',
          'Karahi',
          'Continental',
          'Chinese',
          'Pizza',
        ],
        hasMenu: buildCanonicalUrl('/menu'),
        acceptsReservations: true,
        address: {
          '@type': 'PostalAddress',
          streetAddress: addressLine,
          addressLocality: SITE_CONFIG.brand.city,
          postalCode: '51010',
          addressCountry: 'PK',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Saturday',
              'Sunday',
            ],
            opens: '12:00',
            closes: '23:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Friday'],
            opens: '13:30',
            closes: '23:00',
          },
        ],
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${canonicalHomeUrl}#website`,
        name: `${name} Daska`,
        url: canonicalHomeUrl,
        publisher: { '@id': `${canonicalHomeUrl}#restaurant` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${buildCanonicalUrl('/menu')}?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': getWebPageSchemaType(routeSeo.path),
        '@id': `${canonicalPageUrl}#webpage`,
        url: canonicalPageUrl,
        name: params?.pageTitle || routeSeo.defaultTitle,
        description: params?.pageDescription || routeSeo.defaultDescription,
        isPartOf: { '@id': `${canonicalHomeUrl}#website` },
        about: { '@id': `${canonicalHomeUrl}#restaurant` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: resolvedImageUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
      {
        '@type': 'ItemList',
        name: 'Anzaar Restaurant Navigation',
        itemListElement: ROUTE_SEO_DEFAULTS.map((route, index) => ({
          '@type': 'SiteNavigationElement',
          position: index + 1,
          name: route.shortName,
          description: route.defaultDescription,
          url: buildCanonicalUrl(route.path),
        })),
      },
    ],
  };
}
