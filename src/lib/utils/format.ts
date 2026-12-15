import { SITE_CONFIG } from '@/src/config/site';

/**
 * Formats an integer/number amount into Pakistani Rupees (PKR).
 */
export function formatCurrencyPkr(amount: number): string {
  return new Intl.NumberFormat(SITE_CONFIG.brand.locale, {
    style: 'currency',
    currency: SITE_CONFIG.brand.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Normalizes a Pakistani phone number for display.
 */
export function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `+92 ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  if (digits.startsWith('03') && digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  }
  return raw.trim();
}

/**
 * Converts a display name into a URL-safe slug.
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
