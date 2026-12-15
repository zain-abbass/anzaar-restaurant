import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { DealNotificationBanner } from '@/src/components/deals/DealNotificationBanner';
import { FlyToCartOverlay, OrderTrayDrawer } from '@/src/components/home';
import { SiteFooter, SiteHeader } from '@/src/components/layout';
import {
  FloatingWhatsAppButton,
  GoldenCursorGlow,
} from '@/src/components/ui';
import {
  buildAbsoluteAssetUrl,
  buildCanonicalUrl,
  buildPageTitle,
  buildRestaurantJsonLd,
  getDefaultRouteSeo,
} from '@/src/config/seo';
import { getOptimizedMedia } from '@/src/config/media';
import { AdminAuthProvider } from '@/src/context/AdminAuthContext';
import { OrderTrayProvider } from '@/src/context/OrderTrayContext';
import { SiteContentProvider, useSiteContent } from '@/src/context/SiteContentContext';
import { HomePage } from '@/src/features/public/HomePage';
import { isSafeAssetUrl } from '@/src/lib/admin/service';

const AboutPage = lazy(() =>
  import('@/src/features/public/AboutPage').then((m) => ({
    default: m.AboutPage,
  }))
);
const MenuPage = lazy(() =>
  import('@/src/features/public/MenuPage').then((m) => ({
    default: m.MenuPage,
  }))
);
const GalleryPage = lazy(() =>
  import('@/src/features/public/GalleryPage').then((m) => ({
    default: m.GalleryPage,
  }))
);
const ReservationsPage = lazy(() =>
  import('@/src/features/public/ReservationsPage').then((m) => ({
    default: m.ReservationsPage,
  }))
);
const ContactPage = lazy(() =>
  import('@/src/features/public/ContactPage').then((m) => ({
    default: m.ContactPage,
  }))
);

const AdminLoginPage = lazy(() =>
  import('@/src/features/admin/AdminLoginPage').then((m) => ({
    default: m.AdminLoginPage,
  }))
);
const AdminGuard = lazy(() =>
  import('@/src/features/admin/AdminLayout').then((m) => ({
    default: m.AdminGuard,
  }))
);
const AdminLayout = lazy(() =>
  import('@/src/features/admin/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('@/src/features/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminProductsPage = lazy(() =>
  import('@/src/features/admin/AdminProductsPage').then((m) => ({
    default: m.AdminProductsPage,
  }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/src/features/admin/AdminCategoriesPage').then((m) => ({
    default: m.AdminCategoriesPage,
  }))
);
const AdminDealsPage = lazy(() =>
  import('@/src/features/admin/AdminDealsPage').then((m) => ({
    default: m.AdminDealsPage,
  }))
);
const AdminGalleryPage = lazy(() =>
  import('@/src/features/admin/AdminGalleryPage').then((m) => ({
    default: m.AdminGalleryPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('@/src/features/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);
const AdminSeoPage = lazy(() =>
  import('@/src/features/admin/AdminSeoPage').then((m) => ({
    default: m.AdminSeoPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center bg-[#080808] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="space-y-3">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37]" />
        <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37]/80">
          Loading Anzaar...
        </p>
      </div>
    </div>
  );
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(data: Record<string, unknown>) {
  let script = document.getElementById(
    'anzaar-restaurant-jsonld'
  ) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'anzaar-restaurant-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function RouteMetadataAndScroll() {
  const { pathname, hash } = useLocation();
  const { seoByRoute, settings } = useSiteContent();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (pathname.startsWith('/admin')) {
      document.title = `Admin Portal | ${settings.restaurantName}`;
      upsertMetaTag('meta[name="robots"]', 'name', 'robots', 'noindex,nofollow');
      upsertCanonicalLink(buildCanonicalUrl(pathname));
      return;
    }

    const normalizedPath =
      pathname !== '/' && pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;
    const dbSeo = seoByRoute[normalizedPath];
    const defaultSeo = getDefaultRouteSeo(normalizedPath);

    const resolvedTitle = dbSeo
      ? buildPageTitle(
          dbSeo.page_title.includes(settings.restaurantName)
            ? dbSeo.page_title
            : `${dbSeo.page_title} | ${settings.restaurantName}`
        )
      : defaultSeo.defaultTitle;

    const resolvedDescription =
      dbSeo?.meta_description?.trim() || defaultSeo.defaultDescription;

    const rawSafeImagePath =
      dbSeo?.og_image_url && isSafeAssetUrl(dbSeo.og_image_url)
        ? dbSeo.og_image_url
        : defaultSeo.defaultImage;
    const safeImagePath =
      getOptimizedMedia(rawSafeImagePath)?.src ?? rawSafeImagePath;

    const canonicalUrl = buildCanonicalUrl(defaultSeo.path === normalizedPath ? normalizedPath : '/');
    const resolvedImageUrl = buildAbsoluteAssetUrl(safeImagePath);

    document.title = resolvedTitle;
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag(
      'meta[name="description"]',
      'name',
      'description',
      resolvedDescription
    );
    upsertMetaTag(
      'meta[property="og:site_name"]',
      'property',
      'og:site_name',
      settings.restaurantName
    );
    upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    upsertMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      resolvedDescription
    );
    upsertMetaTag(
      'meta[property="og:image"]',
      'property',
      'og:image',
      resolvedImageUrl
    );
    upsertMetaTag(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      'summary_large_image'
    );
    upsertMetaTag(
      'meta[name="twitter:title"]',
      'name',
      'twitter:title',
      resolvedTitle
    );
    upsertMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      resolvedDescription
    );
    upsertMetaTag(
      'meta[name="twitter:image"]',
      'name',
      'twitter:image',
      resolvedImageUrl
    );
    upsertMetaTag(
      'meta[name="keywords"]',
      'name',
      'keywords',
      defaultSeo.defaultKeywords
    );
    upsertMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      dbSeo?.no_index
        ? 'noindex,nofollow'
        : 'index,follow,max-image-preview:large,max-snippet:-1'
    );

    upsertJsonLdScript(
      buildRestaurantJsonLd({
        routePath: defaultSeo.path,
        pageTitle: resolvedTitle,
        pageDescription: resolvedDescription,
        restaurantName: settings.restaurantName,
        addressLine: settings.addressLine,
        phoneDisplay: settings.phoneDisplay,
        email: settings.email,
        instagramUrl: settings.instagramUrl,
        facebookUrl: settings.facebookUrl,
        imageUrl: safeImagePath,
      })
    );
  }, [
    hash,
    pathname,
    seoByRoute,
    settings.addressLine,
    settings.email,
    settings.facebookUrl,
    settings.instagramUrl,
    settings.phoneDisplay,
    settings.restaurantName,
  ]);

  return null;
}

function PublicRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const routeElement = (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );

  if (prefersReducedMotion) {
    return routeElement;
  }

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {routeElement}
    </motion.div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <>
        <RouteMetadataAndScroll />
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <AdminLayout />
                </AdminGuard>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="deals" element={<AdminDealsPage />} />
              <Route path="gallery" element={<AdminGalleryPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="seo" element={<AdminSeoPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </Suspense>
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#080808] text-[#FFFFFF]">
      <RouteMetadataAndScroll />
      <GoldenCursorGlow />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[4px] focus:bg-[#D4AF37] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080808]"
      >
        Skip to main content
      </a>

      <SiteHeader />

      <main id="main-content" className="flex-1">
        <PublicRoutes />
      </main>

      <SiteFooter />
      <FloatingWhatsAppButton />
      <DealNotificationBanner />
      <FlyToCartOverlay />
      <OrderTrayDrawer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteContentProvider>
        <AdminAuthProvider>
          <OrderTrayProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </OrderTrayProvider>
        </AdminAuthProvider>
      </SiteContentProvider>
    </MotionConfig>
  );
}
