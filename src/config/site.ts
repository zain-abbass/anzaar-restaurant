import type { RouteDefinition } from '@/src/types';

const WHATSAPP_DIGITS = '923314333355';

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_DIGITS}`;
  if (!message || message.trim().length === 0) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const SITE_CONFIG = {
  brand: {
    name: 'Anzaar Restaurant',
    shortName: 'Anzaar',
    subtitle: 'Rooftop Dining Experience',
    city: 'Daska',
    country: 'Pakistan',
    tagline: 'Food · View · Vibes · Rooftop Dining Experience',
    currency: 'PKR' as const,
    locale: 'en-PK',
    timezone: 'Asia/Karachi',
  },
  contact: {
    addressLine: 'Zellbury Rooftop, College Road, Daska 51010, Pakistan',
    phoneDisplay: '+92 331 4333355',
    whatsappNumber: WHATSAPP_DIGITS,
    email: 'reservations@anzaarrestaurantdaska.com',
    hoursRegular: 'Monday – Sunday (Except Friday): 12:00 PM – 11:00 PM',
    hoursFriday: 'Friday: 1:30 PM – 11:00 PM',
    hours: 'Mon–Sun (Except Fri) · 12:00 PM – 11:00 PM | Fri · 1:30 PM – 11:00 PM',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Anzaar+Restaurant+Zellbury+Rooftop+College+Road+Daska+Pakistan',
  },
  social: {
    instagram: 'https://www.instagram.com/anzaar_restaurant/',
    facebook: 'https://www.facebook.com/AnzaarRestaurantDaska',
  },
  ordering: {
    deliveryChargePkr: null as number | null,
    deliveryChargeNote:
      'Delivery charges (if applicable for your area) will be confirmed with you on WhatsApp before dispatch.',
  },
  routes: {
    public: [
      { key: 'home', label: 'Home', path: '/' },
      { key: 'about', label: 'About', path: '/about' },
      { key: 'menu', label: 'Menu', path: '/menu' },
      { key: 'gallery', label: 'Gallery', path: '/gallery' },
      { key: 'reservations', label: 'Reservations', path: '/reservations' },
      { key: 'contact', label: 'Contact', path: '/contact' },
    ] satisfies readonly RouteDefinition[],
    primaryAction: {
      key: 'order',
      label: 'Order Now',
      path: '/menu',
    } satisfies RouteDefinition,
    admin: [
      { key: 'admin-dashboard', label: 'Dashboard', path: '/admin' },
      { key: 'admin-products', label: 'Products', path: '/admin/products' },
      { key: 'admin-categories', label: 'Categories', path: '/admin/categories' },
      { key: 'admin-deals', label: 'Deals & Offers', path: '/admin/deals' },
      { key: 'admin-gallery', label: 'Gallery', path: '/admin/gallery' },
      { key: 'admin-settings', label: 'Restaurant Settings', path: '/admin/settings' },
      { key: 'admin-seo', label: 'SEO Settings', path: '/admin/seo' },
    ] satisfies readonly RouteDefinition[],
  },
} as const;
