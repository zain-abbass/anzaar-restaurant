-- ============================================================================
-- Anzaar Restaurant — Supabase Database Schema, RLS Policies & Storage Bucket
-- Run this script once in your Supabase SQL Editor to provision all 7 admin
-- modules, public read policies, strict admin write authorization, and storage.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Admin Authorization Table & Security-Definer Role Check
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'manager' check (role in ('owner', 'manager', 'host')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_anzaar_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
      and role in ('owner', 'manager', 'host')
  );
$$;

create or replace function public.is_anzaar_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
      and role = 'owner'
  );
$$;

drop policy if exists "admin_users_select_self_or_admin" on public.admin_users;
create policy "admin_users_select_self_or_admin"
  on public.admin_users for select
  using (auth.uid() = user_id or public.is_anzaar_admin());

drop policy if exists "admin_users_owner_manage" on public.admin_users;
create policy "admin_users_owner_manage"
  on public.admin_users for all
  using (public.is_anzaar_owner())
  with check (public.is_anzaar_owner());

-- ----------------------------------------------------------------------------
-- 2. Categories Table
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name text not null,
  item_range text not null default '',
  subtitle text not null default '',
  cover_image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select
  using (is_active = true or public.is_anzaar_admin());

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert"
  on public.categories for insert
  with check (public.is_anzaar_admin());

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update"
  on public.categories for update
  using (public.is_anzaar_admin())
  with check (public.is_anzaar_admin());

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete"
  on public.categories for delete
  using (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 3. Products Table (Strict Foreign Key to Categories)
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  menu_number integer not null default 0,
  category_id text not null references public.categories(id) on update cascade on delete restrict,
  name text not null,
  description text not null default '',
  price_pkr integer not null check (price_pkr >= 0),
  portion_note text,
  featured_label text,
  image_url text,
  image_alt text,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);

alter table public.products enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  using (is_available = true or public.is_anzaar_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products for insert
  with check (public.is_anzaar_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products for update
  using (public.is_anzaar_admin())
  with check (public.is_anzaar_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products for delete
  using (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 4. Deals & Offers Table (Supports Publish Flag & Scheduled Start/Expiry)
-- ----------------------------------------------------------------------------
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  eyebrow text not null default 'LIMITED TIME OFFER',
  title text not null,
  headline text not null,
  description text not null,
  highlight_text text not null default '',
  image_url text,
  image_alt text,
  cta_label text not null default 'Reserve a Table',
  cta_path text not null default '/reservations',
  is_published boolean not null default true,
  is_active boolean not null default true,
  starts_at timestamptz,
  expires_at timestamptz,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.deals add column if not exists is_published boolean not null default true;
alter table public.deals add column if not exists starts_at timestamptz;
alter table public.deals add column if not exists expires_at timestamptz;

create index if not exists deals_schedule_idx
  on public.deals(is_active, is_published, starts_at, expires_at);

alter table public.deals enable row level security;

drop policy if exists "deals_public_read" on public.deals;
create policy "deals_public_read"
  on public.deals for select
  using (
    (
      is_active = true
      and is_published = true
      and (starts_at is null or starts_at <= now())
      and (expires_at is null or expires_at > now())
    )
    or public.is_anzaar_admin()
  );

drop policy if exists "deals_admin_insert" on public.deals;
create policy "deals_admin_insert"
  on public.deals for insert
  with check (
    public.is_anzaar_admin()
    and cta_path like '/%'
    and cta_path not like '//%'
    and (expires_at is null or starts_at is null or expires_at > starts_at)
  );

drop policy if exists "deals_admin_update" on public.deals;
create policy "deals_admin_update"
  on public.deals for update
  using (public.is_anzaar_admin())
  with check (
    public.is_anzaar_admin()
    and cta_path like '/%'
    and cta_path not like '//%'
    and (expires_at is null or starts_at is null or expires_at > starts_at)
  );

drop policy if exists "deals_admin_delete" on public.deals;
create policy "deals_admin_delete"
  on public.deals for delete
  using (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 5. Gallery Images Table
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  category text not null default 'atmosphere'
    check (category in ('interior', 'seating', 'culinary', 'atmosphere', 'celebrations', 'exterior')),
  aspect_ratio text not null default '4:3'
    check (aspect_ratio in ('16:9', '3:2', '4:3', '4:5', '3:4', '1:1')),
  image_url text not null,
  storage_path text,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery_images enable row level security;

drop policy if exists "gallery_public_read" on public.gallery_images;
create policy "gallery_public_read"
  on public.gallery_images for select
  using (is_published = true or public.is_anzaar_admin());

drop policy if exists "gallery_admin_insert" on public.gallery_images;
create policy "gallery_admin_insert"
  on public.gallery_images for insert
  with check (public.is_anzaar_admin());

drop policy if exists "gallery_admin_update" on public.gallery_images;
create policy "gallery_admin_update"
  on public.gallery_images for update
  using (public.is_anzaar_admin())
  with check (public.is_anzaar_admin());

drop policy if exists "gallery_admin_delete" on public.gallery_images;
create policy "gallery_admin_delete"
  on public.gallery_images for delete
  using (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 6. Restaurant Settings Table
-- ----------------------------------------------------------------------------
create table if not exists public.restaurant_settings (
  id text primary key default 'default',
  restaurant_name text not null,
  tagline text not null,
  address_line text not null,
  phone_display text not null,
  whatsapp_number text not null,
  email text not null,
  hours_regular text not null,
  hours_friday text not null,
  pricing_policy_note text not null,
  delivery_charge_pkr integer check (delivery_charge_pkr is null or delivery_charge_pkr >= 0),
  delivery_charge_note text not null default '',
  google_maps_url text not null,
  instagram_url text not null,
  facebook_url text not null,
  updated_at timestamptz not null default now()
);

alter table public.restaurant_settings enable row level security;

drop policy if exists "restaurant_settings_public_read" on public.restaurant_settings;
create policy "restaurant_settings_public_read"
  on public.restaurant_settings for select
  using (true);

drop policy if exists "restaurant_settings_admin_write" on public.restaurant_settings;
create policy "restaurant_settings_admin_write"
  on public.restaurant_settings for all
  using (public.is_anzaar_admin())
  with check (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 7. SEO Settings Table (Per Route)
-- ----------------------------------------------------------------------------
create table if not exists public.seo_settings (
  route_path text primary key,
  page_title text not null,
  meta_description text not null,
  og_image_url text,
  no_index boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.seo_settings enable row level security;

drop policy if exists "seo_settings_public_read" on public.seo_settings;
create policy "seo_settings_public_read"
  on public.seo_settings for select
  using (true);

drop policy if exists "seo_settings_admin_write" on public.seo_settings;
create policy "seo_settings_admin_write"
  on public.seo_settings for all
  using (public.is_anzaar_admin())
  with check (
    public.is_anzaar_admin()
    and route_path like '/%'
    and route_path not like '//%'
  );

-- ----------------------------------------------------------------------------
-- 8. Reservations Table (Stored Customer Bookings — PII Protected)
-- ----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  guest_name text not null,
  guest_phone text not null,
  guest_email text,
  party_size integer not null check (party_size >= 1 and party_size <= 24),
  reservation_date text not null,
  time_slot text not null,
  seating_preference text not null,
  special_requests text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'seated', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.reservations enable row level security;

drop policy if exists "reservations_public_insert" on public.reservations;
create policy "reservations_public_insert"
  on public.reservations for insert
  with check (
    status = 'pending'
    and length(trim(reference_code)) between 6 and 24
    and length(trim(guest_name)) between 2 and 80
    and length(trim(guest_phone)) between 7 and 24
    and (guest_email is null or length(trim(guest_email)) <= 120)
    and party_size between 1 and 24
    and reservation_date ~ '^\d{4}-\d{2}-\d{2}$'
    and length(trim(time_slot)) between 3 and 30
    and seating_preference in ('main-dining', 'private-lounge', 'family-hall', 'outdoor-courtyard')
    and (special_requests is null or length(special_requests) <= 400)
  );

drop policy if exists "reservations_admin_read" on public.reservations;
create policy "reservations_admin_read"
  on public.reservations for select
  using (public.is_anzaar_admin());

drop policy if exists "reservations_admin_update" on public.reservations;
create policy "reservations_admin_update"
  on public.reservations for update
  using (public.is_anzaar_admin())
  with check (public.is_anzaar_admin());

drop policy if exists "reservations_admin_delete" on public.reservations;
create policy "reservations_admin_delete"
  on public.reservations for delete
  using (public.is_anzaar_admin());

-- ----------------------------------------------------------------------------
-- 9. Supabase Storage Bucket & Policies (restaurant-media)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'restaurant-media',
  'restaurant-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "restaurant_media_public_read" on storage.objects;
create policy "restaurant_media_public_read"
  on storage.objects for select
  using (bucket_id = 'restaurant-media');

drop policy if exists "restaurant_media_admin_insert" on storage.objects;
create policy "restaurant_media_admin_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'restaurant-media'
    and public.is_anzaar_admin()
    and (storage.foldername(name))[1] in ('products', 'categories', 'deals', 'gallery', 'seo')
  );

drop policy if exists "restaurant_media_admin_update" on storage.objects;
create policy "restaurant_media_admin_update"
  on storage.objects for update
  using (bucket_id = 'restaurant-media' and public.is_anzaar_admin())
  with check (
    bucket_id = 'restaurant-media'
    and public.is_anzaar_admin()
    and (storage.foldername(name))[1] in ('products', 'categories', 'deals', 'gallery', 'seo')
  );

drop policy if exists "restaurant_media_admin_delete" on storage.objects;
create policy "restaurant_media_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'restaurant-media' and public.is_anzaar_admin());
