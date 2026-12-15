# Security Summary

## Reviewed Files

- `supabase/schema.sql`
- `src/lib/admin/service.ts`
- `src/context/AdminAuthContext.tsx`
- `src/features/admin/AdminLoginPage.tsx`
- `src/features/admin/AdminLayout.tsx`
- `src/lib/validation/primitives.ts`
- `src/lib/validation/schemas.ts`
- `src/lib/ordering/checkout.ts`
- `src/features/public/ReservationsPage.tsx`
- `src/components/home/SpecialDealsSection.tsx`
- `src/App.tsx`
- `index.html`

## Issues Resolved

| Area | Issue Identified | Resolution Implemented |
| :--- | :--- | :--- |
| Public reservation table inserts | `reservations_public_insert` allowed anonymous inserts to supply arbitrary `status` values or oversized/malformed text fields at the database policy level. | Tightened the database insert policy to enforce `status = 'pending'`, valid `YYYY-MM-DD` dates, integer party bounds (`1–24`), seating preference allowlist, and length constraints on every column. |
| Media bucket and path constraints | Storage policies permitted arbitrary file paths under `restaurant-media` without database-level MIME, size, or folder restrictions, and client uploads trusted filename extensions. | Enforced `5 MB` max size and `image/jpeg`, `image/png`, `image/webp`, `image/avif` allowlists on the `restaurant-media` bucket, restricted writes to the five approved folders (`products`, `categories`, `deals`, `gallery`, `seo`), derived upload extensions solely from the verified MIME type, and added `isValidStoragePath` checks rejecting traversal sequences (`..`). |
| Admin login post-auth redirect | Reading `location.state.from` on `/admin/login` only checked a leading `/` prefix, leaving room for protocol-relative or unexpected non-admin paths. | Added strict path sanitization limiting post-login redirects strictly to `/admin` or `/admin/...` routes free of `//`, whitespace, or control characters. |
| Deal button destinations & settings URLs | Deal button links used permissive asset-URL checks instead of strict internal route checks, and restaurant contact email lacked server-side/service format validation. | Restricted deal CTA links (`cta_path`) and SEO `route_path` values to safe single-slash internal routes in both `src/lib/admin/service.ts` and `supabase/schema.sql`, enforced `https://` or `http://` on external links (`google_maps_url`, `instagram_url`, `facebook_url`), and validated `email` format. |
| Input control characters & reservation dates | Text fields could carry hidden control characters into WhatsApp messages or saved reservation records, and past dates were not uniformly blocked in schema validation. | Added `stripControlChars` across checkout, reservation, and contact inputs, added real calendar-date checks rejecting past reservation dates (`getLocalTodayIsoDate()`), enforced seating/inquiry allowlists, and added an explicit `isSubmitting` guard against duplicate reservation submissions. |
| Internal error disclosure | Some Supabase query, upload, and auth session failures forwarded raw database/constraint/token error messages to UI alerts. | Wrapped auth verification, storage, settings, SEO, category, product, deal, and gallery error handlers with `toSafeErrorMessage` to return clear user-facing errors without exposing schema or policy internals. |

## Safeguards Verified

| Safeguard | Implementation Check | Status |
| :--- | :--- | :--- |
| No service-role secrets in frontend | `grep` across `src/`, `index.html`, and `vite.config.ts` confirmed only public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are referenced. | Verified |
| Admin authorization & self-escalation lock | Every `/admin/*` route requires an active Supabase session plus an `admin_users` row (`is_active = true`); `admin_users` writes are locked to existing active `owner` rows via RLS. | Verified |
| Public write protection | Anonymous visitors have read-only access to active catalog/content tables and cannot update/delete products, categories, deals, gallery items, settings, or SEO rows. | Verified |
| Checkout & WhatsApp ordering guards | Empty cart disables the WhatsApp checkout trigger and blocks URL generation; valid name, phone, and address are required and encoded via `encodeURIComponent`. | Verified |
| Dependency vulnerabilities | Checked project packages via `bun audit` (`0` vulnerabilities across 272 packages). | Verified |

## PoC Verification

1. **Reservation Status Bypass & Field Bounds (`supabase/schema.sql`)**
   - *Before fix*: An anonymous `POST` to `/rest/v1/reservations` could submit `status: "confirmed"` or multi-kilobyte strings because the RLS `with check` allowed `status in ('pending', 'confirmed')` and checked no length bounds.
   - *After fix*: `reservations_public_insert` requires `status = 'pending'`, `char_length` bounds on every text field, `party_size between 1 and 24`, `reservation_date ~ '^\d{4}-\d{2}-\d{2}$'`, and `seating_preference in (...)`. Submitting `status: "confirmed"` is rejected by PostgreSQL RLS with `42501`.

2. **Media Upload Extension Spoofing & Storage Path Traversal (`src/lib/admin/service.ts`, `supabase/schema.sql`)**
   - *Before fix*: `uploadMediaAsset` used `file.name.split('.').pop()`, allowing a file named `payload.html` with JPEG MIME headers to keep `.html`, and `deleteStorageObject` passed raw strings without verifying bucket folder boundaries or `..`.
   - *After fix*: `uploadMediaAsset` looks up the extension strictly from `MIME_TO_EXTENSION[file.type]`, rejects `file.size <= 0` or `> 5242880`, and `isValidStoragePath` blocks any path containing `..` or targeting outside `(products|categories|deals|gallery|seo)/[a-zA-Z0-9._-]+`. Storage policies mirror the folder, MIME, and `5 MB` constraints server-side.

3. **Admin Post-Login Redirect Confinement (`src/features/admin/AdminLoginPage.tsx`)**
   - *Before fix*: Any pathname in `location.state.from` starting with `/` (including `//evil.example` or `/menu`) could trigger a post-login redirect outside the admin workspace.
   - *After fix*: `sanitizeAdminRedirectPath` requires the target to equal `/admin` or start with `/admin/`, rejecting `//`, whitespace, or non-admin targets and defaulting safely to `/admin`.

4. **Internal Link & External URL Validation (`src/lib/admin/service.ts`, `src/components/home/SpecialDealsSection.tsx`, `supabase/schema.sql`)**
   - *Before fix*: Deal `cta_path` could hold an external `https://` link rather than an internal route, and `SpecialDealsSection` treated it via `isSafeAssetUrl`.
   - *After fix*: `isSafeInternalPath` and RLS check `cta_path like '/%' and cta_path not like '//%'` enforce internal routes end-to-end, while external social/map fields in `restaurant_settings` require `https:` or `http:` via `new URL(...)`.

5. **Order Checkout & Reservation Integrity (`src/lib/ordering/checkout.ts`, `src/lib/validation/schemas.ts`, `src/features/public/ReservationsPage.tsx`)**
   - *Verified flow*: Attempting checkout with an empty tray disables the button and throws if invoked programmatically; missing or invalid phone/address is blocked with field errors; valid submissions strip control characters (`\x00-\x1F\x7F`) and generate an encoded `https://wa.me/...` link containing customer details, delivery address, line items, subtotal, and total. Reservation submissions reject past calendar dates and ignore rapid repeat clicks while `isSubmitting` is active.
