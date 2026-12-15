import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BRAND_IDENTITY } from '@/src/config/brand';
import { SITE_CONFIG } from '@/src/config/site';
import {
  type CuratedMediaAsset,
} from '@/src/config/media';
import {
  HOMEPAGE_FEATURED_DISHES,
  type HomepageFeaturedDish,
} from '@/src/data/homepage';
import {
  OFFICIAL_GALLERY_PHOTOS,
  type GalleryPhotoItem,
} from '@/src/data/gallery';
import {
  OFFICIAL_MENU_CATEGORIES,
  OFFICIAL_MENU_ITEMS,
  type OfficialMenuCategory,
  type OfficialMenuItem,
} from '@/src/data/menu';
import {
  isDealCurrentlyLive,
  parseIsoTimestampMs,
} from '@/src/lib/deals/schedule';
import { getSupabaseClient } from '@/src/lib/supabase';
import type {
  DealRow,
  RestaurantSettingsRow,
  SeoSettingRow,
} from '@/src/lib/admin/service';

export interface LiveRestaurantSettings {
  readonly restaurantName: string;
  readonly tagline: string;
  readonly addressLine: string;
  readonly phoneDisplay: string;
  readonly whatsappNumber: string;
  readonly email: string;
  readonly hoursRegular: string;
  readonly hoursFriday: string;
  readonly pricingPolicyNote: string;
  readonly deliveryChargePkr: number | null;
  readonly deliveryChargeNote: string;
  readonly googleMapsUrl: string;
  readonly instagramUrl: string;
  readonly facebookUrl: string;
}

export interface LiveDeal {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly headline: string;
  readonly description: string;
  readonly highlightText: string;
  readonly imageSrc: string | null;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly ctaPath: string;
  readonly isPublished: boolean;
  readonly startsAt: string | null;
  readonly expiresAt: string | null;
}

interface SiteContentContextValue {
  readonly categories: readonly OfficialMenuCategory[];
  readonly menuItems: readonly OfficialMenuItem[];
  readonly featuredDishes: readonly HomepageFeaturedDish[];
  readonly activeDeals: readonly LiveDeal[];
  readonly hasConfiguredDealTable: boolean;
  readonly dealsLoaded: boolean;
  readonly galleryPhotos: readonly GalleryPhotoItem[];
  readonly settings: LiveRestaurantSettings;
  readonly seoByRoute: Readonly<Record<string, SeoSettingRow>>;
  readonly isUsingSupabase: boolean;
  readonly refreshPublicContent: () => Promise<void>;
  readonly buildDynamicWhatsAppUrl: (message?: string) => string;
}

const DEFAULT_SETTINGS: LiveRestaurantSettings = {
  restaurantName: SITE_CONFIG.brand.name,
  tagline: SITE_CONFIG.brand.tagline,
  addressLine: SITE_CONFIG.contact.addressLine,
  phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
  whatsappNumber: SITE_CONFIG.contact.whatsappNumber,
  email: SITE_CONFIG.contact.email,
  hoursRegular: SITE_CONFIG.contact.hoursRegular,
  hoursFriday: SITE_CONFIG.contact.hoursFriday,
  pricingPolicyNote: BRAND_IDENTITY.pricingPolicyNote,
  deliveryChargePkr: SITE_CONFIG.ordering.deliveryChargePkr,
  deliveryChargeNote: SITE_CONFIG.ordering.deliveryChargeNote,
  googleMapsUrl: SITE_CONFIG.contact.googleMapsUrl,
  instagramUrl: SITE_CONFIG.social.instagram,
  facebookUrl: SITE_CONFIG.social.facebook,
};

const CATEGORY_LABEL_MAP: Record<CuratedMediaAsset['category'], string> = {
  interior: 'Interior & Architecture',
  seating: 'Dining Tables & Seating',
  culinary: 'Food & Signature Dishes',
  atmosphere: 'Rooftop Atmosphere',
  celebrations: 'Events & Celebrations',
  exterior: 'Exterior & Brand',
};

function mapSettingsRow(row: RestaurantSettingsRow): LiveRestaurantSettings {
  return {
    restaurantName: row.restaurant_name,
    tagline: row.tagline,
    addressLine: row.address_line,
    phoneDisplay: row.phone_display,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    hoursRegular: row.hours_regular,
    hoursFriday: row.hours_friday,
    pricingPolicyNote: row.pricing_policy_note,
    deliveryChargePkr: row.delivery_charge_pkr,
    deliveryChargeNote: row.delivery_charge_note,
    googleMapsUrl: row.google_maps_url,
    instagramUrl: row.instagram_url,
    facebookUrl: row.facebook_url,
  };
}

function mapDealRow(row: DealRow): LiveDeal {
  return {
    id: row.id,
    eyebrow: row.eyebrow,
    title: row.title,
    headline: row.headline,
    description: row.description,
    highlightText: row.highlight_text,
    imageSrc: row.image_url?.trim() || null,
    imageAlt: row.image_alt || row.title,
    ctaLabel: row.cta_label || 'Reserve a Table',
    ctaPath: row.cta_path || '/reservations',
    isPublished: row.is_published ?? true,
    startsAt: row.starts_at ?? null,
    expiresAt: row.expires_at ?? null,
  };
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  const [categories, setCategories] = useState<readonly OfficialMenuCategory[]>(
    OFFICIAL_MENU_CATEGORIES
  );
  const [menuItems, setMenuItems] = useState<readonly OfficialMenuItem[]>(
    OFFICIAL_MENU_ITEMS
  );
  const [featuredDishes, setFeaturedDishes] = useState<
    readonly HomepageFeaturedDish[]
  >(HOMEPAGE_FEATURED_DISHES);
  const [rawDeals, setRawDeals] = useState<readonly DealRow[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [hasConfiguredDealTable, setHasConfiguredDealTable] = useState(false);
  const [dealsLoaded, setDealsLoaded] = useState(false);
  const [galleryPhotos, setGalleryPhotos] = useState<
    readonly GalleryPhotoItem[]
  >(OFFICIAL_GALLERY_PHOTOS);
  const [settings, setSettings] =
    useState<LiveRestaurantSettings>(DEFAULT_SETTINGS);
  const [seoByRoute, setSeoByRoute] = useState<Record<string, SeoSettingRow>>(
    {}
  );
  const [isUsingSupabase, setIsUsingSupabase] = useState(false);

  const refreshPublicContent = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      setIsUsingSupabase(false);
      setDealsLoaded(true);
      return;
    }

    try {
      const [
        categoriesRes,
        productsRes,
        dealsRes,
        galleryRes,
        settingsRes,
        seoRes,
      ] = await Promise.all([
        client
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        client
          .from('products')
          .select('*')
          .eq('is_available', true)
          .order('menu_number', { ascending: true })
          .order('display_order', { ascending: true }),
        client
          .from('deals')
          .select('*')
          .order('display_order', { ascending: true }),
        client
          .from('gallery_images')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        client
          .from('restaurant_settings')
          .select('*')
          .eq('id', 'default')
          .maybeSingle(),
        client.from('seo_settings').select('*'),
      ]);

      setIsUsingSupabase(true);

      const categoryMap = new Map<string, string>();
      if (!categoriesRes.error && categoriesRes.data && categoriesRes.data.length > 0) {
        const mappedCategories: OfficialMenuCategory[] = categoriesRes.data.map(
          (row) => {
            categoryMap.set(row.id, row.name);
            return {
              id: row.id,
              name: row.name,
              itemRange: row.item_range,
              subtitle: row.subtitle,
              coverImageSrc: row.cover_image_url ?? undefined,
            };
          }
        );
        setCategories(mappedCategories);
      }

      if (!productsRes.error && productsRes.data && productsRes.data.length > 0) {
        const mappedItems: OfficialMenuItem[] = productsRes.data.map((row) => ({
          id: row.id,
          menuNumber: row.menu_number,
          categoryId: row.category_id,
          categoryLabel: categoryMap.get(row.category_id) ?? row.category_id,
          name: row.name,
          description: row.description,
          pricePkr: row.price_pkr,
          portionNote: row.portion_note ?? undefined,
          featuredLabel: row.featured_label ?? undefined,
          imageSrc: row.image_url ?? undefined,
          imageAlt: row.image_alt ?? row.name,
        }));
        setMenuItems(mappedItems);

        const featuredRows = productsRes.data
          .filter((row) => row.is_featured)
          .slice(0, 4);
        if (featuredRows.length > 0) {
          setFeaturedDishes(
            featuredRows.map((row) => ({
              id: row.id,
              menuNumber: row.menu_number,
              categoryId: 'karahi-handi',
              categoryLabel: categoryMap.get(row.category_id) ?? row.category_id,
              name: row.name,
              description: row.description,
              pricePkr: row.price_pkr,
              portionNote: row.portion_note ?? undefined,
              featuredLabel: row.featured_label ?? undefined,
              imageSrc: row.image_url || HOMEPAGE_FEATURED_DISHES[0].imageSrc,
              imageAlt: row.image_alt || row.name,
            }))
          );
        }
      }

      if (!dealsRes.error && dealsRes.data) {
        setHasConfiguredDealTable(true);
        setRawDeals(dealsRes.data);
        setNowMs(Date.now());
      }
      setDealsLoaded(true);

      if (!galleryRes.error && galleryRes.data && galleryRes.data.length > 0) {
        setGalleryPhotos(
          galleryRes.data.map((row) => ({
            id: row.id,
            title: row.title,
            caption: row.caption,
            category: row.category,
            categoryLabel: CATEGORY_LABEL_MAP[row.category],
            imageSrc: row.image_url,
            imageAlt: row.caption || row.title,
            aspectRatio: row.aspect_ratio,
          }))
        );
      }

      if (!settingsRes.error && settingsRes.data) {
        setSettings(mapSettingsRow(settingsRes.data));
      }

      if (!seoRes.error && seoRes.data) {
        const nextSeo: Record<string, SeoSettingRow> = {};
        for (const row of seoRes.data) {
          nextSeo[row.route_path] = row;
        }
        setSeoByRoute(nextSeo);
      }
    } catch {
      setDealsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  // Keep deal schedule evaluation live without requiring page reloads.
  useEffect(() => {
    if (rawDeals.length === 0) return;

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);

    let nextBoundaryDelay: number | null = null;
    for (const deal of rawDeals) {
      const startMs = parseIsoTimestampMs(deal.starts_at);
      const expiryMs = parseIsoTimestampMs(deal.expires_at);
      for (const candidate of [startMs, expiryMs]) {
        if (candidate !== null && candidate > nowMs) {
          const delta = candidate - nowMs;
          if (nextBoundaryDelay === null || delta < nextBoundaryDelay) {
            nextBoundaryDelay = delta;
          }
        }
      }
    }

    const boundaryTimeoutId =
      nextBoundaryDelay !== null && nextBoundaryDelay <= 3_600_000
        ? window.setTimeout(() => {
            setNowMs(Date.now());
          }, nextBoundaryDelay + 150)
        : null;

    return () => {
      window.clearInterval(intervalId);
      if (boundaryTimeoutId !== null) {
        window.clearTimeout(boundaryTimeoutId);
      }
    };
  }, [rawDeals, nowMs]);

  const activeDeals = useMemo<readonly LiveDeal[]>(() => {
    return rawDeals
      .filter((deal) => isDealCurrentlyLive(deal, nowMs))
      .map(mapDealRow);
  }, [rawDeals, nowMs]);

  const buildDynamicWhatsAppUrl = useCallback(
    (message?: string) => {
      const digits =
        settings.whatsappNumber.replace(/\D/g, '') ||
        SITE_CONFIG.contact.whatsappNumber;
      const base = `https://wa.me/${digits}`;
      if (!message || message.trim().length === 0) {
        return base;
      }
      return `${base}?text=${encodeURIComponent(message)}`;
    },
    [settings.whatsappNumber]
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      categories,
      menuItems,
      featuredDishes,
      activeDeals,
      hasConfiguredDealTable,
      dealsLoaded,
      galleryPhotos,
      settings,
      seoByRoute,
      isUsingSupabase,
      refreshPublicContent,
      buildDynamicWhatsAppUrl,
    }),
    [
      categories,
      menuItems,
      featuredDishes,
      activeDeals,
      hasConfiguredDealTable,
      dealsLoaded,
      galleryPhotos,
      settings,
      seoByRoute,
      isUsingSupabase,
      refreshPublicContent,
      buildDynamicWhatsAppUrl,
    ]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside a SiteContentProvider');
  }
  return ctx;
}
