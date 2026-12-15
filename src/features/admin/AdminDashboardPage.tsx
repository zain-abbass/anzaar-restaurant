import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FolderKanban,
  Globe,
  Images,
  RefreshCw,
  Settings,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { Button, Surface, Text } from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  type DashboardStats,
  fetchDashboardStats,
  seedCatalogToSupabase,
} from '@/src/lib/admin/service';

export function AdminDashboardPage() {
  const { refreshPublicContent } = useSiteContent();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchDashboardStats();
      setStats(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard statistics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  async function handleSeedCatalog() {
    setSeeding(true);
    setError(null);
    setSeedSuccess(null);
    try {
      const summary = await seedCatalogToSupabase();
      await Promise.all([loadStats(), refreshPublicContent()]);
      setSeedSuccess(
        `Synced ${summary.categoriesSeeded} categories, ${summary.productsSeeded} dishes, and ${summary.gallerySeeded} gallery records into Supabase.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to initialize database.'
      );
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#34312A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
            Module 1 · Overview
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
            Dashboard
          </h1>
          <Text variant="muted">
            Live database metrics across Anzaar Restaurant&apos;s Supabase
            tables.
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => void loadStats()}
            disabled={loading || seeding}
          >
            Refresh Stats
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Database className="h-4 w-4" aria-hidden="true" />}
            onClick={() => void handleSeedCatalog()}
            isLoading={seeding}
          >
            Sync Starter Catalog to DB
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[6px] border border-[#E07670]/50 bg-[#181818] px-4 py-3 text-sm text-[#E07670]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {seedSuccess && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[6px] border border-[#D4AF37]/50 bg-[#181818] px-4 py-3 text-sm text-[#F1CC69]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{seedSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Surface tone="card" padding="md" className="space-y-3">
          <div className="flex items-center justify-between text-[#D4AF37]">
            <span className="font-sans text-xs font-medium tracking-[0.12em] uppercase">
              Total Products
            </span>
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-serif text-4xl font-semibold text-[#FFFFFF] tabular-figures">
            {loading ? '—' : (stats?.productsCount ?? 0)}
          </p>
          <Link
            to="/admin/products"
            className="inline-block font-sans text-xs text-[#A39D93] hover:text-[#D4AF37]"
          >
            Manage products →
          </Link>
        </Surface>

        <Surface tone="card" padding="md" className="space-y-3">
          <div className="flex items-center justify-between text-[#D4AF37]">
            <span className="font-sans text-xs font-medium tracking-[0.12em] uppercase">
              Categories
            </span>
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-serif text-4xl font-semibold text-[#FFFFFF] tabular-figures">
            {loading ? '—' : (stats?.categoriesCount ?? 0)}
          </p>
          <Link
            to="/admin/categories"
            className="inline-block font-sans text-xs text-[#A39D93] hover:text-[#D4AF37]"
          >
            Manage categories →
          </Link>
        </Surface>

        <Surface tone="card" padding="md" className="space-y-3">
          <div className="flex items-center justify-between text-[#D4AF37]">
            <span className="font-sans text-xs font-medium tracking-[0.12em] uppercase">
              Active Deals
            </span>
            <Tag className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="font-serif text-4xl font-semibold text-[#FFFFFF] tabular-figures">
            {loading ? '—' : (stats?.activeDealsCount ?? 0)}
          </p>
          <Link
            to="/admin/deals"
            className="inline-block font-sans text-xs text-[#A39D93] hover:text-[#D4AF37]"
          >
            Manage deals &amp; offers →
          </Link>
        </Surface>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link to="/admin/gallery" className="block">
          <Surface
            tone="card"
            padding="md"
            className="h-full space-y-2 border-[#34312A] hover:border-[#D4AF37]/60"
          >
            <Images className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-[#FFFFFF]">
              Gallery Manager
            </h2>
            <Text variant="muted">
              Upload new rooftop photography to storage and remove outdated
              items.
            </Text>
          </Surface>
        </Link>

        <Link to="/admin/settings" className="block">
          <Surface
            tone="card"
            padding="md"
            className="h-full space-y-2 border-[#34312A] hover:border-[#D4AF37]/60"
          >
            <Settings className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-[#FFFFFF]">
              Restaurant Settings
            </h2>
            <Text variant="muted">
              Update address, opening hours, WhatsApp number, and delivery
              charges.
            </Text>
          </Surface>
        </Link>

        <Link to="/admin/seo" className="block">
          <Surface
            tone="card"
            padding="md"
            className="h-full space-y-2 border-[#34312A] hover:border-[#D4AF37]/60"
          >
            <Globe className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-medium text-[#FFFFFF]">
              SEO Settings
            </h2>
            <Text variant="muted">
              Manage per-page titles, meta descriptions, and social sharing
              images.
            </Text>
          </Surface>
        </Link>
      </div>
    </div>
  );
}
