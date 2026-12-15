/**
 * Anzaar Restaurant — Stage 02 Brand Identity Analysis
 * Updated from @anzaar_restaurant Instagram assets and official 120-item menu sheets.
 */

export interface BrandIdentityProfile {
  readonly positioning: string;
  readonly personality: readonly string[];
  readonly verifiedCuisinePillars: readonly string[];
  readonly officialMenuCategories: readonly string[];
  readonly pricingPolicyNote: string;
  readonly logoAnalysis: {
    readonly markDescription: string;
    readonly wordmarkStyle: string;
    readonly observedColors: readonly string[];
  };
  readonly visualDirection: {
    readonly aesthetic: string;
    readonly photographyStyle: string;
    readonly typographyDirection: string;
    readonly colorRationale: string;
  };
  readonly socialVerification: {
    readonly instagramUrl: string;
    readonly instagramAccessibleUnauthenticated: boolean;
    readonly facebookUrl: string;
    readonly facebookAccessibleUnauthenticated: boolean;
    readonly note: string;
  };
}

export const BRAND_IDENTITY: BrandIdentityProfile = {
  positioning:
    'Anzaar Rooftop (Zellbury Rooftop, College Road, Daska) delivers a contemporary rooftop dining experience combining traditional Pakistani karahi, handi, and charcoal BBQ with Continental steaks, pasta, pizza, smash burgers, Chinese mains, and celebration hosting.',
  personality: [
    'Warm Rooftop Hospitality ("Food · View · Vibes")',
    'Dramatic Black & Burnished Gold Interior',
    'Pakistani Culinary Heritage with Modern Presentation',
    'Celebration & Family Gathering Destination',
  ],
  verifiedCuisinePillars: [
    'Pakistani Main Course (Karahi, Handi, Biryani & Tandoor)',
    'Charcoal BBQ & Grill (Malai Boti, Zafrani Boti, Seekh Kabab)',
    'Continental Steaks & Pasta (Tarragon, Mushroom, Black Pepper, Alfredo)',
    'Burgers, Sandwiches & Wood-Fired Style Pizza',
    'Chinese Main & Chowmein',
    'Mocktail Bar, Specialty Coffee & Private Celebrations',
  ],
  officialMenuCategories: [
    'Starters',
    'Soups',
    'Salads',
    'BBQ',
    'Pakistani Main Course Karahi',
    'Handi Section',
    'Rice Section',
    'Continental (Chicken Steaks)',
    'Pasta',
    'Burgers',
    'Sandwiches',
    'Pizza',
    'Chinese Main',
    'Chowmein',
    'Tandoor',
    'Side Order',
    'Beverages',
    'Dip Sauces',
  ],
  pricingPolicyNote:
    'All menu prices are in PKR and exclusive of prevailing G.S.T. + 5% service charges.',
  logoAnalysis: {
    markDescription:
      'Circular obsidian emblem featuring a warm amber-gold flame silhouette containing Arabic/Urdu calligraphy ("انظار" / Anzaar), accented by a subtle skyline dining backdrop.',
    wordmarkStyle:
      'Clean geometric uppercase sans-serif "ANZAAR" paired with wide-tracked "ROOFTOP" sub-title flanked by horizontal rules.',
    observedColors: [
      'Matte Obsidian & Black Ceilings / Table Linens',
      'Burnished Amber & Champagne Gold (Logo, Rooftop Signage, Fluted Columns, Pendant Lights, Embroidered Napkins)',
      'Warm Ivory & Camel Velvet Seating',
      'Lush Emerald Botanical Accents',
    ],
  },
  visualDirection: {
    aesthetic:
      'Authentic alignment between Anzaar’s physical interior (matte black ceilings, brass pendant lighting, backlit marble mocktail bar, gold-embroidered black napkins) and our obsidian/charcoal + champagne gold design system.',
    photographyStyle:
      'Dark-slate overhead and moody flame-lit culinary photography preserving rich spice, grill char, and warm golden interior illumination.',
    typographyDirection:
      'Cormorant Garamond serif display headlines paired with Plus Jakarta Sans body copy and tabular PKR figures, complementing Anzaar’s geometric logo lockup.',
    colorRationale:
      'Visual inspection of Anzaar’s rooftop exterior signage, dining hall interior, and embroidered collateral confirms deep obsidian black (#080808), rich charcoal (#101010 / #181818), rich gold (#D4AF37), and crisp white (#FFFFFF) are native to the restaurant’s luxury brand identity.',
  },
  socialVerification: {
    instagramUrl: 'https://www.instagram.com/anzaar_restaurant/',
    instagramAccessibleUnauthenticated: false,
    facebookUrl: 'https://www.facebook.com/AnzaarRestaurantDaska',
    facebookAccessibleUnauthenticated: false,
    note: 'Instagram (@anzaar_restaurant) assets and the full 120-item menu sheets were supplied directly by the user for concept integration. Commercial publication requires Anzaar Restaurant permission.',
  },
} as const;
