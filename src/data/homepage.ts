import { MEDIA_ASSETS } from '@/src/config/media';
import type { ImageAspectRatio } from '@/src/components/ui/RestaurantImage';

export type HomepageCategoryId =
  | 'all'
  | 'karahi-handi'
  | 'bbq'
  | 'continental'
  | 'pizza-fastfood';

export interface HomepageFoodCategory {
  readonly id: Exclude<HomepageCategoryId, 'all'>;
  readonly name: string;
  readonly itemRangeLabel: string;
  readonly description: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly aspectRatio: Exclude<ImageAspectRatio, 'auto'>;
  readonly menuCategorySlug: string;
}

export interface HomepageFeaturedDish {
  readonly id: string;
  readonly menuNumber: number;
  readonly categoryId: string;
  readonly categoryLabel: string;
  readonly name: string;
  readonly description: string;
  readonly pricePkr: number;
  readonly portionNote?: string;
  readonly featuredLabel?: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export interface HomepageExperiencePhoto {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly aspectRatio: Exclude<ImageAspectRatio, 'auto'>;
}

export const HOMEPAGE_HERO_MEDIA = MEDIA_ASSETS.foodSteamingGrilledFish;
export const HOMEPAGE_INTRO_MEDIA = MEDIA_ASSETS.introBanquetteWall;
export const HOMEPAGE_RESERVATION_MEDIA = MEDIA_ASSETS.seatingLongFamilyTable;
export const HOMEPAGE_LOCATION_MEDIA = MEDIA_ASSETS.exteriorRooftopSignage;

export const HOMEPAGE_CATEGORIES: readonly HomepageFoodCategory[] = [
  {
    id: 'karahi-handi',
    name: 'Pakistani Karahi & Handi',
    itemRangeLabel: '18 Traditional Specialties',
    description:
      'Slow-simmered karahis and handis prepared fresh to order with traditional spices, ginger, and aromatic herbs.',
    imageSrc: MEDIA_ASSETS.foodChickenKarahi.src,
    imageAlt: MEDIA_ASSETS.foodChickenKarahi.alt,
    aspectRatio: '4:5',
    menuCategorySlug: 'pakistani-karahi',
  },
  {
    id: 'bbq',
    name: 'Charcoal BBQ & Grill',
    itemRangeLabel: '16 Grill Selections',
    description:
      'Live charcoal skewers featuring creamy Chicken Malai Boti, Zafrani Boti, Reshmi Kabab, and Mutton Seekh Kabab.',
    imageSrc: MEDIA_ASSETS.foodMalaiBoti.src,
    imageAlt: MEDIA_ASSETS.foodMalaiBoti.alt,
    aspectRatio: '4:5',
    menuCategorySlug: 'bbq',
  },
  {
    id: 'continental',
    name: 'Artisan Pasta & Steaks',
    itemRangeLabel: '10 Signature Plates',
    description:
      'Rich Alfredo Fettuccine, chargrilled chicken steaks finished in herb sauces, sautéed greens, and fries.',
    imageSrc: MEDIA_ASSETS.foodAlfredoPasta.src,
    imageAlt: MEDIA_ASSETS.foodAlfredoPasta.alt,
    aspectRatio: '4:5',
    menuCategorySlug: 'pasta',
  },
  {
    id: 'pizza-fastfood',
    name: 'Pizza & Smash Burgers',
    itemRangeLabel: '10 Oven & Grill Favorites',
    description:
      'Stone-baked specialty pizzas alongside Beef Smash, Juicy Lucy, and Butter Lava burgers.',
    imageSrc: MEDIA_ASSETS.foodPizzaCheesePull.src,
    imageAlt: MEDIA_ASSETS.foodPizzaCheesePull.alt,
    aspectRatio: '4:5',
    menuCategorySlug: 'pizza',
  },
] as const;

export const HOMEPAGE_FEATURED_DISHES: readonly HomepageFeaturedDish[] = [
  {
    id: 'menu-42',
    menuNumber: 42,
    categoryId: 'karahi-handi',
    categoryLabel: 'Pakistani Karahi',
    name: 'Chicken Achari Karahi',
    description:
      'Tender chicken wok-tossed in tangy pickled spices, julienned ginger, green chilies, and fresh lime.',
    pricePkr: 1690,
    portionNote: 'Half PKR 1,690 · Full PKR 2,790',
    featuredLabel: 'House Signature',
    imageSrc: MEDIA_ASSETS.foodAchariKarahi.src,
    imageAlt: MEDIA_ASSETS.foodAchariKarahi.alt,
  },
  {
    id: 'menu-43',
    menuNumber: 43,
    categoryId: 'karahi-handi',
    categoryLabel: 'Pakistani Karahi',
    name: 'Mutton Karahi',
    description:
      'Tender bone-in mutton slow-cooked in authentic tomato and cracked black pepper masala, served hot with naan.',
    pricePkr: 2900,
    portionNote: 'Half PKR 2,900 · Full PKR 5,500',
    featuredLabel: 'Chef Recommended',
    imageSrc: MEDIA_ASSETS.foodMuttonKarahi.src,
    imageAlt: MEDIA_ASSETS.foodMuttonKarahi.alt,
  },
  {
    id: 'menu-65',
    menuNumber: 65,
    categoryId: 'continental',
    categoryLabel: 'Continental',
    name: 'Tarragon Chicken Steak',
    description:
      'Chargrilled chicken fillet glazed in creamy tarragon sauce with sautéed seasonal vegetables and crisp fries.',
    pricePkr: 1490,
    portionNote: 'Choice of Mash, Fries, or Garlic Rice',
    featuredLabel: 'Chef Selection',
    imageSrc: MEDIA_ASSETS.foodTarragonSteakOverhead.src,
    imageAlt: MEDIA_ASSETS.foodTarragonSteakOverhead.alt,
  },
  {
    id: 'menu-81',
    menuNumber: 81,
    categoryId: 'pizza-fastfood',
    categoryLabel: 'Pizza',
    name: 'Alfredo Pizza',
    description:
      'Creamy white-sauce base topped with seasoned chicken, mushrooms, and golden baked mozzarella.',
    pricePkr: 1500,
    portionNote: 'S PKR 850 · M PKR 1,500 · L PKR 2,200',
    featuredLabel: 'Oven Favorite',
    imageSrc: MEDIA_ASSETS.foodPizzaSlice.src,
    imageAlt: MEDIA_ASSETS.foodPizzaSlice.alt,
  },
] as const;

export const HOMEPAGE_EXPERIENCE_PHOTOS: readonly HomepageExperiencePhoto[] = [
  {
    id: 'exp-booth-canopy',
    title: 'Warm Booth & Canopy Dining',
    caption: 'Backlit amber lattice walls, tufted seating, and trailing rooftop greenery.',
    imageSrc: MEDIA_ASSETS.interiorBoothCanopy.src,
    imageAlt: MEDIA_ASSETS.interiorBoothCanopy.alt,
    aspectRatio: '4:3',
  },
  {
    id: 'exp-mocktail-bar',
    title: 'Mocktail & Beverage Counter',
    caption: 'Fluted black counter framed by backlit marble shelving and brass pendants.',
    imageSrc: MEDIA_ASSETS.barFrontCounter.src,
    imageAlt: MEDIA_ASSETS.barFrontCounter.alt,
    aspectRatio: '4:3',
  },
  {
    id: 'exp-table-setting',
    title: 'Signature Table Details',
    caption: 'Gold-embroidered cloth linens prepared for evening service.',
    imageSrc: MEDIA_ASSETS.atmosphereNapkinGoblet.src,
    imageAlt: MEDIA_ASSETS.atmosphereNapkinGoblet.alt,
    aspectRatio: '4:3',
  },
] as const;
