/**
 * Centralized Brand Asset Library Registry (Stage 02)
 * Maps retrieved @anzaar_restaurant Instagram assets stored under /public/images/
 * alongside remaining optional clean-shot slots.
 */

export type AssetStatus = 'retrieved-prototype' | 'conceptual-placeholder' | 'awaiting-upload';

export type AssetCategory =
  | 'branding'
  | 'signature-dishes'
  | 'bbq'
  | 'burgers'
  | 'pizza'
  | 'chinese-continental'
  | 'platters'
  | 'interior'
  | 'exterior'
  | 'atmosphere'
  | 'promotions';

export interface BrandAssetSlot {
  readonly id: string;
  readonly label: string;
  readonly category: AssetCategory;
  readonly src: string | null;
  readonly targetPath: string;
  readonly aspectRatio: '16:9' | '4:3' | '3:4' | '1:1' | 'auto';
  readonly recommendedResolution: string;
  readonly alt: string;
  readonly status: AssetStatus;
  readonly requiresCommercialPermission: boolean;
  readonly uploadInstructions: string;
}

export const BRAND_ASSETS: readonly BrandAssetSlot[] = [
  {
    id: 'brand-logo-emblem',
    label: 'Official Anzaar Golden Flame Emblem',
    category: 'branding',
    src: '/images/branding/anzaar-flame-emblem.png',
    targetPath: '/public/images/branding/anzaar-flame-emblem.png',
    aspectRatio: 'auto',
    recommendedResolution: '1030x1526 transparent PNG',
    alt: 'Official Anzaar Restaurant golden Arabic calligraphy flame emblem',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Transparent golden flame emblem supplied by user for header, hero, and footer branding.',
  },
  {
    id: 'brand-logo-light',
    label: 'Secondary Logo (Light Background)',
    category: 'branding',
    src: '/images/branding/logo-light.svg',
    targetPath: '/public/images/branding/logo-light.png',
    aspectRatio: 'auto',
    recommendedResolution: '560x112 SVG or transparent PNG',
    alt: 'Anzaar Restaurant light-background conceptual wordmark',
    status: 'conceptual-placeholder',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Conceptual placeholder for light collateral. Upload official dark-ink logo variant if available.',
  },
  {
    id: 'interior-main-hall',
    label: 'Main Dining Hall & Chandeliers',
    category: 'interior',
    src: '/images/restaurant/interior/main-dining-hall.png',
    targetPath: '/public/images/restaurant/interior/main-dining-hall.png',
    aspectRatio: '16:9',
    recommendedResolution: '1920x1080 WebP/PNG',
    alt: 'Anzaar Restaurant main dining hall with crystal chandeliers, fluted gold columns, and indoor greenery',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'interior-tufted-lounge',
    label: 'Tufted Camel Sofa Dining Lounge',
    category: 'interior',
    src: '/images/restaurant/interior/tufted-sofa-lounge.png',
    targetPath: '/public/images/restaurant/interior/tufted-sofa-lounge.png',
    aspectRatio: '16:9',
    recommendedResolution: '1920x1080 WebP/PNG',
    alt: 'Tufted camel-velvet sofa booths, backlit marble arches, and geometric flooring at Anzaar Restaurant',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'interior-mocktail-bar',
    label: 'Mocktail Bar & Brass Pendants',
    category: 'interior',
    src: '/images/restaurant/interior/mocktail-bar.png',
    targetPath: '/public/images/restaurant/interior/mocktail-bar.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Fluted black mocktail bar with backlit marble shelves and cylindrical gold pendant lamps at Anzaar Restaurant',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'exterior-rooftop-signage',
    label: 'Anzaar Rooftop Exterior Signage',
    category: 'exterior',
    src: '/images/restaurant/exterior/rooftop-signage.png',
    targetPath: '/public/images/restaurant/exterior/rooftop-signage.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Anzaar Restaurant rooftop exterior gold signage and flame emblem on College Road, Daska',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant exterior showcase.',
  },
  {
    id: 'atmosphere-table-napkin',
    label: 'Gold-Embroidered Table Setting',
    category: 'atmosphere',
    src: '/images/restaurant/atmosphere/table-setting-napkin.png',
    targetPath: '/public/images/restaurant/atmosphere/table-setting-napkin.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Black cloth napkin embroidered with gold Anzaar flame emblem inside dining goblet',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-achari-karahi',
    label: 'Signature Achari Karahi',
    category: 'signature-dishes',
    src: '/images/food/signature-dishes/achari-karahi.png',
    targetPath: '/public/images/food/signature-dishes/achari-karahi.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Traditional Achari Karahi garnished with julienned ginger, green chilies, and lime in an iron karahi',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-chicken-karahi',
    label: 'Chicken Karahi (Flame-Lit)',
    category: 'signature-dishes',
    src: '/images/food/signature-dishes/chicken-karahi.png',
    targetPath: '/public/images/food/signature-dishes/chicken-karahi.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Steaming Chicken Karahi garnished with fresh coriander and chilies against open hearth flames',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-malai-boti',
    label: 'Chicken Malai Boti Sizzler',
    category: 'bbq',
    src: '/images/food/bbq/chicken-malai-boti.png',
    targetPath: '/public/images/food/bbq/chicken-malai-boti.png',
    aspectRatio: '1:1',
    recommendedResolution: '1080x1080 WebP/PNG',
    alt: 'Charcoal-grilled Chicken Malai Boti served on a cast-iron sizzler platter with red onions and mint chutney',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-tarragon-steak',
    label: 'Tarragon Chicken Steak',
    category: 'chinese-continental',
    src: '/images/food/chinese-continental/tarragon-steak.png',
    targetPath: '/public/images/food/chinese-continental/tarragon-steak.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Grilled Chicken Tarragon Steak with creamy herb sauce, sautéed greens, pasta, and seasoned fries',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-stuffed-croquettes',
    label: 'Signature Breaded Croquettes Platter',
    category: 'chinese-continental',
    src: '/images/food/chinese-continental/stuffed-croquettes.png',
    targetPath: '/public/images/food/chinese-continental/stuffed-croquettes.png',
    aspectRatio: '1:1',
    recommendedResolution: '1080x1080 WebP/PNG',
    alt: 'Golden breaded chicken croquettes plated with mashed potatoes, greens, and Anzaar emblem flag',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-pizza-slice',
    label: 'Signature Melted Cheese Pizza',
    category: 'pizza',
    src: '/images/food/pizza/alfredo-pizza-slice.png',
    targetPath: '/public/images/food/pizza/alfredo-pizza-slice.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Freshly baked signature pizza with melted cheese pull served on a wooden board at Anzaar Restaurant',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'food-burgers-standalone',
    label: 'Smash Burger & Sandwiches (Optional Standalone)',
    category: 'burgers',
    src: null,
    targetPath: '/public/images/food/burgers/beef-smash-burger.webp',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP',
    alt: 'Beef Smash Burger and gourmet sandwiches at Anzaar Restaurant',
    status: 'awaiting-upload',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Optional standalone burger close-up (Beef Smash / Butter Lava Burger) if available without poll overlay.',
  },
  {
    id: 'promo-celebrate',
    label: 'Private Events & Celebrations',
    category: 'promotions',
    src: '/images/promotions/celebrate-every-moment.png',
    targetPath: '/public/images/promotions/celebrate-every-moment.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Private celebration and birthday dining setup at Anzaar Restaurant',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
  {
    id: 'promo-pizza-or-burger',
    label: 'Pizza vs. Burger Showcase',
    category: 'promotions',
    src: '/images/promotions/pizza-or-burger.png',
    targetPath: '/public/images/promotions/pizza-or-burger.png',
    aspectRatio: '4:3',
    recommendedResolution: '1200x900 WebP/PNG',
    alt: 'Anzaar Rooftop Pizza or Burger featured menu comparison graphic',
    status: 'retrieved-prototype',
    requiresCommercialPermission: true,
    uploadInstructions:
      'Retrieved from @anzaar_restaurant.',
  },
] as const;

export function getBrandAssetById(id: string): BrandAssetSlot | undefined {
  return BRAND_ASSETS.find((asset) => asset.id === id);
}
