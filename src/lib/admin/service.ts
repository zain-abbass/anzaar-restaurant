import type { Session } from '@supabase/supabase-js';
import { BRAND_IDENTITY } from '@/src/config/brand';
import { ROUTE_SEO_DEFAULTS } from '@/src/config/seo';
import { SITE_CONFIG } from '@/src/config/site';
import { OFFICIAL_GALLERY_PHOTOS } from '@/src/data/gallery';
import { OFFICIAL_MENU_CATEGORIES, OFFICIAL_MENU_ITEMS } from '@/src/data/menu';
import {
  isDealCurrentlyLive,
  parseIsoTimestampMs,
} from '@/src/lib/deals/schedule';
import { getSupabaseClient, type Database } from '@/src/lib/supabase';
import { slugify } from '@/src/lib/utils';

export type AdminUserRow = Database['public']['Tables']['admin_users']['Row'];
export type CategoryRow = Database['public']['Tables']['categories']['Row'];
export type ProductRow = Database['public']['Tables']['products']['Row'];
export type DealRow = Database['public']['Tables']['deals']['Row'];
export type GalleryRow = Database['public']['Tables']['gallery_images']['Row'];
export type RestaurantSettingsRow =
  Database['public']['Tables']['restaurant_settings']['Row'];
export type SeoSettingRow = Database['public']['Tables']['seo_settings']['Row'];
export type ReservationRow =
  Database['public']['Tables']['reservations']['Row'];

export interface AdminSessionContext {
  readonly session: Session;
  readonly profile: AdminUserRow;
}

export interface DashboardStats {
  readonly productsCount: number;
  readonly categoriesCount: number;
  readonly activeDealsCount: number;
}

const STORAGE_BUCKET = 'restaurant-media';
const MIME_TO_EXTENSION: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
const STORAGE_PATH_PATTERN =
  /^(products|categories|deals|gallery|seo)\/[a-zA-Z0-9._-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function toSafeErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const msg = err.message.trim();
    if (
      msg &&
      !/relation |column |constraint |postgres|postgrest|jwt|policy/i.test(msg)
    ) {
      return msg;
    }
  }
  return fallback;
}

export function isValidStoragePath(path?: string | null): boolean {
  if (!path) return false;
  const trimmed = path.trim();
  return !trimmed.includes('..') && STORAGE_PATH_PATTERN.test(trimmed);
}

export function isSafeInternalPath(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !/[\s\x00-\x1f]/.test(trimmed)
  );
}

export function isSafeAssetUrl(value?: string | null): boolean {
  if (!value || value.trim().length === 0) return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function assertSafeAssetUrl(value: string | null | undefined, label: string) {
  if (!isSafeAssetUrl(value)) {
    throw new Error(`${label} must be a valid http(s) URL or root-relative path.`);
  }
}

export function assertSafeExternalHttpUrl(
  value: string | null | undefined,
  label: string
) {
  if (!value || value.trim().length === 0) return;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error(`${label} must start with https:// or http://.`);
    }
  } catch {
    throw new Error(`${label} must be a valid https:// or http:// URL.`);
  }
}

function getClientOrThrow() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.'
    );
  }
  return client;
}

export async function verifyAdminSession(): Promise<AdminSessionContext | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  const {
    data: { session },
    error: sessionError,
  } = await client.auth.getSession();

  if (sessionError) {
    throw new Error('Unable to verify your active authentication session.');
  }
  if (!session?.user) {
    return null;
  }

  const { data: profile, error: profileError } = await client
    .from('admin_users')
    .select('*')
    .eq('user_id', session.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (profileError) {
    throw new Error('Unable to verify administrator permissions.');
  }

  if (!profile) {
    return null;
  }

  return { session, profile };
}

export async function requireAuthorizedAdmin(): Promise<{
  client: NonNullable<ReturnType<typeof getSupabaseClient>>;
  admin: AdminSessionContext;
}> {
  const client = getClientOrThrow();
  const admin = await verifyAdminSession();
  if (!admin) {
    throw new Error(
      'Unauthorized: please sign in with an active Anzaar admin account.'
    );
  }
  return { client, admin };
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<AdminSessionContext> {
  const client = getClientOrThrow();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new Error('Email and password are required.');
  }
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error('Please enter a valid admin email address.');
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data.session || !data.user) {
    throw new Error('Invalid email or password.');
  }

  const { data: profile, error: profileError } = await client
    .from('admin_users')
    .select('*')
    .eq('user_id', data.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (profileError) {
    await client.auth.signOut();
    throw new Error('Unable to verify administrator account status.');
  }

  if (!profile) {
    await client.auth.signOut();
    throw new Error(
      'Access denied: this account does not have an active Anzaar admin role.'
    );
  }

  return { session: data.session, profile };
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Unable to sign out cleanly.'));
  }
}

// ----------------------------------------------------------------------------
// 1. Dashboard Statistics (Strictly Real Database Counts)
// ----------------------------------------------------------------------------
export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { client } = await requireAuthorizedAdmin();

  const [productsRes, categoriesRes, dealsRes] = await Promise.all([
    client.from('products').select('id', { count: 'exact', head: true }),
    client.from('categories').select('id', { count: 'exact', head: true }),
    client
      .from('deals')
      .select('id, is_active, is_published, starts_at, expires_at'),
  ]);

  if (productsRes.error) {
    throw new Error(
      toSafeErrorMessage(productsRes.error, 'Failed to load product statistics.')
    );
  }
  if (categoriesRes.error) {
    throw new Error(
      toSafeErrorMessage(categoriesRes.error, 'Failed to load category statistics.')
    );
  }

  let activeDealsCount = 0;
  if (dealsRes.error) {
    // Graceful fallback if live Supabase schema has not yet added scheduling columns.
    if (/column .* does not exist/i.test(dealsRes.error.message)) {
      const legacyDealsRes = await client
        .from('deals')
        .select('id, is_active')
        .eq('is_active', true);
      if (legacyDealsRes.error) {
        throw new Error(
          toSafeErrorMessage(legacyDealsRes.error, 'Failed to load deals statistics.')
        );
      }
      activeDealsCount = legacyDealsRes.data?.length ?? 0;
    } else {
      throw new Error(
        toSafeErrorMessage(dealsRes.error, 'Failed to load deals statistics.')
      );
    }
  } else {
    const nowMs = Date.now();
    activeDealsCount = (dealsRes.data ?? []).filter((deal) =>
      isDealCurrentlyLive(deal, nowMs)
    ).length;
  }

  return {
    productsCount: productsRes.count ?? 0,
    categoriesCount: categoriesRes.count ?? 0,
    activeDealsCount,
  };
}

// ----------------------------------------------------------------------------
// Storage Media Upload Utility
// ----------------------------------------------------------------------------
export async function uploadMediaAsset(
  file: File,
  folder: 'products' | 'categories' | 'deals' | 'gallery' | 'seo'
): Promise<{ readonly publicUrl: string; readonly storagePath: string }> {
  const { client } = await requireAuthorizedAdmin();

  const ext = MIME_TO_EXTENSION[file.type];
  if (!ext) {
    throw new Error(
      'Unsupported file format. Upload a JPG, PNG, WebP, or AVIF image.'
    );
  }
  if (file.size <= 0) {
    throw new Error('Selected file is empty. Choose a valid image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }

  const baseName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'anzaar-media';
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${baseName}.${ext}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '31536000',
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      toSafeErrorMessage(uploadError, 'Storage upload failed. Please try again.')
    );
  }

  const {
    data: { publicUrl },
  } = client.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

  return { publicUrl, storagePath };
}

export async function deleteStorageObject(storagePath: string): Promise<void> {
  const { client } = await requireAuthorizedAdmin();
  const trimmed = storagePath.trim();
  if (!trimmed) return;
  if (!isValidStoragePath(trimmed)) {
    throw new Error('Invalid media storage path.');
  }
  const { error } = await client.storage
    .from(STORAGE_BUCKET)
    .remove([trimmed]);
  if (error) {
    throw new Error(
      toSafeErrorMessage(error, 'Failed to remove file from storage.')
    );
  }
}

// ----------------------------------------------------------------------------
// 2 & 3. Categories & Products CRUD
// ----------------------------------------------------------------------------
export async function listCategories(): Promise<readonly CategoryRow[]> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load categories.'));
  }
  return data ?? [];
}

export async function upsertCategory(input: {
  readonly id?: string;
  readonly name: string;
  readonly item_range: string;
  readonly subtitle: string;
  readonly cover_image_url: string | null;
  readonly display_order: number;
  readonly is_active: boolean;
}): Promise<CategoryRow> {
  const { client } = await requireAuthorizedAdmin();

  const name = input.name.trim();
  if (name.length < 2) {
    throw new Error('Category name must be at least 2 characters.');
  }
  assertSafeAssetUrl(input.cover_image_url, 'Category cover image');

  const id = input.id?.trim() || slugify(name);
  if (!id) {
    throw new Error('Valid category slug/ID could not be derived.');
  }

  const payload: Database['public']['Tables']['categories']['Insert'] = {
    id,
    name,
    item_range: input.item_range.trim(),
    subtitle: input.subtitle.trim(),
    cover_image_url: input.cover_image_url?.trim() || null,
    display_order: Math.max(0, Math.trunc(input.display_order)),
    is_active: input.is_active,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from('categories')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to save category.'));
  }
  return data;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const { client } = await requireAuthorizedAdmin();
  const trimmedId = categoryId.trim();
  if (!trimmedId) {
    throw new Error('Invalid category identifier.');
  }

  const { count, error: countError } = await client
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', trimmedId);

  if (countError) {
    throw new Error(
      toSafeErrorMessage(countError, 'Failed to verify category usage.')
    );
  }
  if ((count ?? 0) > 0) {
    throw new Error(
      `Cannot delete category while ${count} product(s) belong to it. Reassign or delete those products first.`
    );
  }

  const { error } = await client.from('categories').delete().eq('id', trimmedId);
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to delete category.'));
  }
}

export async function listProducts(): Promise<readonly ProductRow[]> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('products')
    .select('*')
    .order('menu_number', { ascending: true })
    .order('name', { ascending: true });
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load products.'));
  }
  return data ?? [];
}

export async function upsertProduct(input: {
  readonly id?: string;
  readonly menu_number: number;
  readonly category_id: string;
  readonly name: string;
  readonly description: string;
  readonly price_pkr: number;
  readonly portion_note: string | null;
  readonly featured_label: string | null;
  readonly image_url: string | null;
  readonly image_alt: string | null;
  readonly is_featured: boolean;
  readonly is_available: boolean;
  readonly display_order: number;
}): Promise<ProductRow> {
  const { client } = await requireAuthorizedAdmin();

  const name = input.name.trim();
  if (name.length < 2) {
    throw new Error('Product name must be at least 2 characters.');
  }
  if (!input.category_id.trim()) {
    throw new Error('Please select a valid category.');
  }
  if (!Number.isFinite(input.price_pkr) || input.price_pkr < 0) {
    throw new Error('Price must be zero or greater in PKR.');
  }
  assertSafeAssetUrl(input.image_url, 'Product image');

  // Verify category relationship exists before saving.
  const { data: categoryCheck, error: categoryError } = await client
    .from('categories')
    .select('id')
    .eq('id', input.category_id)
    .maybeSingle();

  if (categoryError) {
    throw new Error(
      toSafeErrorMessage(categoryError, 'Failed to verify product category.')
    );
  }
  if (!categoryCheck) {
    throw new Error('Selected category no longer exists. Please refresh.');
  }

  const id =
    input.id?.trim() ||
    `prod-${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;

  const payload: Database['public']['Tables']['products']['Insert'] = {
    id,
    menu_number: Math.max(0, Math.trunc(input.menu_number)),
    category_id: input.category_id,
    name,
    description: input.description.trim(),
    price_pkr: Math.round(input.price_pkr),
    portion_note: input.portion_note?.trim() || null,
    featured_label: input.featured_label?.trim() || null,
    image_url: input.image_url?.trim() || null,
    image_alt: input.image_alt?.trim() || name,
    is_featured: input.is_featured,
    is_available: input.is_available,
    display_order: Math.max(0, Math.trunc(input.display_order)),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from('products')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to save product.'));
  }
  return data;
}

export async function deleteProduct(productId: string): Promise<void> {
  const { client } = await requireAuthorizedAdmin();
  const trimmedId = productId.trim();
  if (!trimmedId) {
    throw new Error('Invalid product identifier.');
  }
  const { error } = await client.from('products').delete().eq('id', trimmedId);
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to delete product.'));
  }
}

// ----------------------------------------------------------------------------
// 4. Deals & Offers CRUD
// ----------------------------------------------------------------------------
export async function listDeals(): Promise<readonly DealRow[]> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('deals')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load deals.'));
  }
  return data ?? [];
}

export async function upsertDeal(input: {
  readonly id?: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly headline: string;
  readonly description: string;
  readonly highlight_text: string;
  readonly image_url: string | null;
  readonly image_alt: string | null;
  readonly cta_label: string;
  readonly cta_path: string;
  readonly is_active: boolean;
  readonly is_published: boolean;
  readonly starts_at: string | null;
  readonly expires_at: string | null;
  readonly display_order: number;
}): Promise<DealRow> {
  const { client } = await requireAuthorizedAdmin();

  if (input.title.trim().length < 2) {
    throw new Error('Deal title is required.');
  }
  if (input.headline.trim().length < 2) {
    throw new Error('Deal headline or offer summary is required.');
  }
  assertSafeAssetUrl(input.image_url, 'Deal image');
  const trimmedCtaPath = input.cta_path.trim() || '/reservations';
  if (!isSafeInternalPath(trimmedCtaPath)) {
    throw new Error(
      'Deal button link must be an internal website path starting with "/" (e.g. /reservations).'
    );
  }

  const startsAtMs = parseIsoTimestampMs(input.starts_at);
  const expiresAtMs = parseIsoTimestampMs(input.expires_at);
  if (
    startsAtMs !== null &&
    expiresAtMs !== null &&
    expiresAtMs <= startsAtMs
  ) {
    throw new Error(
      'Expiry date and time must be later than the start date and time.'
    );
  }

  const payload: Database['public']['Tables']['deals']['Insert'] = {
    ...(input.id ? { id: input.id } : {}),
    eyebrow: input.eyebrow.trim() || 'LIMITED TIME OFFER',
    title: input.title.trim(),
    headline: input.headline.trim(),
    description: input.description.trim(),
    highlight_text: input.highlight_text.trim(),
    image_url: input.image_url?.trim() || null,
    image_alt: input.image_alt?.trim() || input.title.trim(),
    cta_label: input.cta_label.trim() || 'Reserve a Table',
    cta_path: trimmedCtaPath,
    is_active: input.is_active,
    is_published: input.is_published,
    starts_at: input.starts_at,
    expires_at: input.expires_at,
    display_order: Math.max(0, Math.trunc(input.display_order)),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from('deals')
    .upsert(payload, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) {
    if (/column .* does not exist/i.test(error.message)) {
      throw new Error(
        'Database schema needs the latest deals scheduling migration. Please re-run supabase/schema.sql in Supabase SQL Editor.'
      );
    }
    throw new Error(toSafeErrorMessage(error, 'Failed to save deal.'));
  }
  return data;
}

export async function toggleDealStatus(
  dealId: string,
  isActive: boolean
): Promise<DealRow> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('deals')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('id', dealId)
    .select('*')
    .single();
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to update deal status.'));
  }
  return data;
}

export async function toggleDealPublished(
  dealId: string,
  isPublished: boolean
): Promise<DealRow> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('deals')
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq('id', dealId)
    .select('*')
    .single();
  if (error) {
    if (/column .* does not exist/i.test(error.message)) {
      throw new Error(
        'Database schema needs the latest deals scheduling migration. Please re-run supabase/schema.sql in Supabase SQL Editor.'
      );
    }
    throw new Error(
      toSafeErrorMessage(error, 'Failed to update deal publish state.')
    );
  }
  return data;
}

export async function deleteDeal(dealId: string): Promise<void> {
  const { client } = await requireAuthorizedAdmin();
  const trimmedId = dealId.trim();
  if (!trimmedId) {
    throw new Error('Invalid deal identifier.');
  }
  const { error } = await client.from('deals').delete().eq('id', trimmedId);
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to delete deal.'));
  }
}

// ----------------------------------------------------------------------------
// 5. Gallery CRUD + Storage Upload/Delete
// ----------------------------------------------------------------------------
export async function listGalleryImages(): Promise<readonly GalleryRow[]> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load gallery photos.'));
  }
  return data ?? [];
}

export async function createGalleryImage(input: {
  readonly title: string;
  readonly caption: string;
  readonly category: GalleryRow['category'];
  readonly aspect_ratio: GalleryRow['aspect_ratio'];
  readonly image_url: string;
  readonly storage_path?: string | null;
  readonly is_published: boolean;
  readonly display_order: number;
}): Promise<GalleryRow> {
  const { client } = await requireAuthorizedAdmin();

  if (input.title.trim().length < 2) {
    throw new Error('Image title is required.');
  }
  assertSafeAssetUrl(input.image_url, 'Gallery image URL');
  if (!input.image_url.trim()) {
    throw new Error('Please upload an image or provide a valid image URL.');
  }
  if (input.storage_path && !isValidStoragePath(input.storage_path)) {
    throw new Error('Invalid media storage path.');
  }

  const { data, error } = await client
    .from('gallery_images')
    .insert({
      title: input.title.trim(),
      caption: input.caption.trim(),
      category: input.category,
      aspect_ratio: input.aspect_ratio,
      image_url: input.image_url.trim(),
      storage_path: input.storage_path?.trim() || null,
      is_published: input.is_published,
      display_order: Math.max(0, Math.trunc(input.display_order)),
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to save gallery photo.'));
  }
  return data;
}

export async function deleteGalleryImage(item: GalleryRow): Promise<void> {
  const { client } = await requireAuthorizedAdmin();

  if (item.storage_path) {
    if (!isValidStoragePath(item.storage_path)) {
      throw new Error('Invalid media storage path.');
    }
    const { error: storageError } = await client.storage
      .from(STORAGE_BUCKET)
      .remove([item.storage_path]);
    if (storageError) {
      throw new Error(
        toSafeErrorMessage(storageError, 'Failed to remove file from storage.')
      );
    }
  }

  const { error } = await client
    .from('gallery_images')
    .delete()
    .eq('id', item.id);
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to delete gallery photo.'));
  }
}

// ----------------------------------------------------------------------------
// 6. Restaurant Settings CRUD
// ----------------------------------------------------------------------------
export async function fetchRestaurantSettings(): Promise<RestaurantSettingsRow | null> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('restaurant_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load restaurant settings.'));
  }
  return data;
}

export async function saveRestaurantSettings(
  input: Omit<RestaurantSettingsRow, 'id' | 'updated_at'>
): Promise<RestaurantSettingsRow> {
  const { client } = await requireAuthorizedAdmin();

  if (input.restaurant_name.trim().length < 2) {
    throw new Error('Restaurant name is required.');
  }
  if (input.address_line.trim().length < 5) {
    throw new Error('Complete address is required.');
  }
  if (input.phone_display.trim().length < 7) {
    throw new Error('Valid display phone number is required.');
  }
  if (input.whatsapp_number.replace(/\D/g, '').length < 10) {
    throw new Error('Valid WhatsApp number digits are required.');
  }
  const trimmedEmail = input.email.trim();
  if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
    throw new Error('Contact email must be a valid email address.');
  }
  assertSafeExternalHttpUrl(input.google_maps_url, 'Google Maps URL');
  assertSafeExternalHttpUrl(input.instagram_url, 'Instagram URL');
  assertSafeExternalHttpUrl(input.facebook_url, 'Facebook URL');

  const { data, error } = await client
    .from('restaurant_settings')
    .upsert(
      {
        id: 'default',
        restaurant_name: input.restaurant_name.trim(),
        tagline: input.tagline.trim(),
        address_line: input.address_line.trim(),
        phone_display: input.phone_display.trim(),
        whatsapp_number: input.whatsapp_number.replace(/\D/g, ''),
        email: trimmedEmail,
        hours_regular: input.hours_regular.trim(),
        hours_friday: input.hours_friday.trim(),
        pricing_policy_note: input.pricing_policy_note.trim(),
        delivery_charge_pkr:
          input.delivery_charge_pkr !== null &&
          Number.isFinite(input.delivery_charge_pkr)
            ? Math.max(0, Math.round(input.delivery_charge_pkr))
            : null,
        delivery_charge_note: input.delivery_charge_note.trim(),
        google_maps_url: input.google_maps_url.trim(),
        instagram_url: input.instagram_url.trim(),
        facebook_url: input.facebook_url.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to save restaurant settings.'));
  }
  return data;
}

// ----------------------------------------------------------------------------
// 7. SEO Settings CRUD
// ----------------------------------------------------------------------------
export async function listSeoSettings(): Promise<readonly SeoSettingRow[]> {
  const { client } = await requireAuthorizedAdmin();
  const { data, error } = await client
    .from('seo_settings')
    .select('*')
    .order('route_path', { ascending: true });
  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to load SEO settings.'));
  }
  return data ?? [];
}

export async function saveSeoSetting(input: {
  readonly route_path: string;
  readonly page_title: string;
  readonly meta_description: string;
  readonly og_image_url: string | null;
  readonly no_index: boolean;
}): Promise<SeoSettingRow> {
  const { client } = await requireAuthorizedAdmin();

  if (!isSafeInternalPath(input.route_path)) {
    throw new Error('Route path must be a valid path starting with /.');
  }
  if (input.page_title.trim().length < 2) {
    throw new Error('Page title is required.');
  }
  if (input.meta_description.trim().length < 10) {
    throw new Error('Meta description must be at least 10 characters.');
  }
  assertSafeAssetUrl(input.og_image_url, 'Social share image URL');

  const { data, error } = await client
    .from('seo_settings')
    .upsert(
      {
        route_path: input.route_path.trim(),
        page_title: input.page_title.trim(),
        meta_description: input.meta_description.trim(),
        og_image_url: input.og_image_url?.trim() || null,
        no_index: input.no_index,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'route_path' }
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(toSafeErrorMessage(error, 'Failed to save SEO setting.'));
  }
  return data;
}

// ----------------------------------------------------------------------------
// Verified Admin Catalog Initialization Helper (Only Runs Explicitly by Admin)
// ----------------------------------------------------------------------------
export async function seedCatalogToSupabase(): Promise<{
  readonly categoriesSeeded: number;
  readonly productsSeeded: number;
  readonly gallerySeeded: number;
}> {
  const { client } = await requireAuthorizedAdmin();

  const categoryRows: Database['public']['Tables']['categories']['Insert'][] =
    OFFICIAL_MENU_CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      name: cat.name,
      item_range: cat.itemRange,
      subtitle: cat.subtitle,
      cover_image_url: cat.coverImageSrc ?? null,
      display_order: idx + 1,
      is_active: true,
    }));

  const { error: catErr } = await client
    .from('categories')
    .upsert(categoryRows, { onConflict: 'id' });
  if (catErr) throw new Error(`Categories seed failed: ${catErr.message}`);

  const featuredIds = new Set(['menu-42', 'menu-43', 'menu-65', 'menu-81']);
  const productRows: Database['public']['Tables']['products']['Insert'][] =
    OFFICIAL_MENU_ITEMS.map((item, idx) => ({
      id: item.id,
      menu_number: item.menuNumber,
      category_id: item.categoryId,
      name: item.name,
      description: item.description,
      price_pkr: item.pricePkr,
      portion_note: item.portionNote ?? null,
      featured_label: item.featuredLabel ?? null,
      image_url: item.imageSrc ?? null,
      image_alt: item.imageAlt ?? item.name,
      is_featured: featuredIds.has(item.id),
      is_available: true,
      display_order: idx + 1,
    }));

  const { error: prodErr } = await client
    .from('products')
    .upsert(productRows, { onConflict: 'id' });
  if (prodErr) throw new Error(`Products seed failed: ${prodErr.message}`);

  const { count: galleryCount, error: galleryCountErr } = await client
    .from('gallery_images')
    .select('id', { count: 'exact', head: true });
  if (galleryCountErr) throw new Error(galleryCountErr.message);

  let gallerySeeded = 0;
  if ((galleryCount ?? 0) === 0) {
    const galleryRows: Database['public']['Tables']['gallery_images']['Insert'][] =
      OFFICIAL_GALLERY_PHOTOS.map((photo, idx) => ({
        title: photo.title,
        caption: photo.caption,
        category: photo.category,
        aspect_ratio: photo.aspectRatio,
        image_url: photo.imageSrc,
        storage_path: null,
        is_published: true,
        display_order: idx + 1,
      }));
    const { error: galErr } = await client
      .from('gallery_images')
      .insert(galleryRows);
    if (galErr) throw new Error(`Gallery seed failed: ${galErr.message}`);
    gallerySeeded = galleryRows.length;
  }

  const { error: settingsErr } = await client
    .from('restaurant_settings')
    .upsert(
      {
        id: 'default',
        restaurant_name: SITE_CONFIG.brand.name,
        tagline: SITE_CONFIG.brand.tagline,
        address_line: SITE_CONFIG.contact.addressLine,
        phone_display: SITE_CONFIG.contact.phoneDisplay,
        whatsapp_number: SITE_CONFIG.contact.whatsappNumber,
        email: SITE_CONFIG.contact.email,
        hours_regular: SITE_CONFIG.contact.hoursRegular,
        hours_friday: SITE_CONFIG.contact.hoursFriday,
        pricing_policy_note: BRAND_IDENTITY.pricingPolicyNote,
        delivery_charge_pkr: SITE_CONFIG.ordering.deliveryChargePkr,
        delivery_charge_note: SITE_CONFIG.ordering.deliveryChargeNote,
        google_maps_url: SITE_CONFIG.contact.googleMapsUrl,
        instagram_url: SITE_CONFIG.social.instagram,
        facebook_url: SITE_CONFIG.social.facebook,
      },
      { onConflict: 'id' }
    );
  if (settingsErr) {
    throw new Error(`Settings seed failed: ${settingsErr.message}`);
  }

  const seoSeedRows: Database['public']['Tables']['seo_settings']['Insert'][] =
    ROUTE_SEO_DEFAULTS.map((route) => ({
      route_path: route.path,
      page_title: route.defaultTitle,
      meta_description: route.defaultDescription,
      og_image_url: route.defaultImage,
      no_index: false,
    }));

  const { error: seoErr } = await client
    .from('seo_settings')
    .upsert(seoSeedRows, { onConflict: 'route_path' });
  if (seoErr) throw new Error(`SEO seed failed: ${seoErr.message}`);

  return {
    categoriesSeeded: categoryRows.length,
    productsSeeded: productRows.length,
    gallerySeeded,
  };
}
