import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { AlertCircle, CheckCircle2, Save, Upload } from 'lucide-react';
import { ROUTE_SEO_DEFAULTS } from '@/src/config/seo';
import { Button, Input, Surface, Text, Textarea } from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  listSeoSettings,
  saveSeoSetting,
  type SeoSettingRow,
  uploadMediaAsset,
} from '@/src/lib/admin/service';
import { cn } from '@/src/lib/utils';

const MANAGED_ROUTES = ROUTE_SEO_DEFAULTS;

export function AdminSeoPage() {
  const { refreshPublicContent } = useSiteContent();
  const [recordsByPath, setRecordsByPath] = useState<
    Record<string, SeoSettingRow>
  >({});
  const [selectedPath, setSelectedPath] = useState('/');
  const [pageTitle, setPageTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [noIndex, setNoIndex] = useState(false);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const hydrateRouteForm = useCallback(
    (path: string, map: Record<string, SeoSettingRow>) => {
      const existing = map[path];
      const fallback =
        MANAGED_ROUTES.find((r) => r.path === path) ?? MANAGED_ROUTES[0];
      setPageTitle(existing?.page_title ?? fallback.defaultTitle);
      setMetaDescription(
        existing?.meta_description ?? fallback.defaultDescription
      );
      setOgImageUrl(existing?.og_image_url ?? fallback.defaultImage);
      setNoIndex(existing?.no_index ?? false);
    },
    []
  );

  const loadSeo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listSeoSettings();
      const map: Record<string, SeoSettingRow> = {};
      for (const row of rows) {
        map[row.route_path] = row;
      }
      setRecordsByPath(map);
      hydrateRouteForm(selectedPath, map);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load SEO settings.'
      );
    } finally {
      setLoading(false);
    }
  }, [hydrateRouteForm, selectedPath]);

  useEffect(() => {
    void loadSeo();
  }, [loadSeo]);

  function handleSelectRoute(path: string) {
    setSelectedPath(path);
    setSuccess(null);
    setError(null);
    hydrateRouteForm(path, recordsByPath);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { publicUrl } = await uploadMediaAsset(file, 'seo');
      setOgImageUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OG image upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const saved = await saveSeoSetting({
        route_path: selectedPath,
        page_title: pageTitle,
        meta_description: metaDescription,
        og_image_url: ogImageUrl || null,
        no_index: noIndex,
      });

      setRecordsByPath((prev) => ({ ...prev, [selectedPath]: saved }));
      await refreshPublicContent();
      setSuccess(
        `Saved SEO metadata for "${selectedPath}" and applied live to website document tags.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save SEO setting.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-[#34312A] pb-6">
        <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
          Module 7 · Search &amp; Social Metadata
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
          SEO Settings
        </h1>
        <Text variant="muted">
          Configure page titles, meta descriptions, indexing directives, and
          social sharing preview images per website route.
        </Text>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#E07670]/50 bg-[#181818] px-4 py-3 text-sm text-[#E07670]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#D4AF37]/50 bg-[#181818] px-4 py-3 text-sm text-[#F1CC69]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {MANAGED_ROUTES.map((route) => (
          <button
            key={route.path}
            type="button"
            onClick={() => handleSelectRoute(route.path)}
            className={cn(
              'min-h-[38px] rounded-[4px] border px-3.5 py-2 font-sans text-xs font-medium cursor-pointer',
              selectedPath === route.path
                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                : 'border-[#34312A] bg-[#101010] text-[#D0CCC4] hover:border-[#D4AF37]/50'
            )}
          >
            {route.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">Loading SEO records...</Text>
        </Surface>
      ) : (
        <Surface tone="card" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={`Page Title (${selectedPath})`}
              value={pageTitle}
              onChange={(e) => setPageTitle(e.target.value)}
              helperText="Recommended length: 30–65 characters."
              required
            />

            <Textarea
              label="Meta Description"
              rows={3}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              helperText={`${metaDescription.trim().length} characters (recommended 110–160 characters).`}
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input
                  label="Social Sharing (OG) Image URL"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Social Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={uploading}
                      onChange={(e) => void handleImageUpload(e)}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      const fallback =
                        MANAGED_ROUTES.find((r) => r.path === selectedPath) ??
                        MANAGED_ROUTES[0];
                      setOgImageUrl(fallback.defaultImage);
                    }}
                    className="inline-flex items-center rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] hover:border-[#D4AF37] hover:text-[#F1CC69] cursor-pointer"
                  >
                    Use Default Image
                  </button>
                </div>
              </div>

              {ogImageUrl ? (
                <div className="flex items-center gap-4 rounded-[6px] border border-[#34312A] bg-[#080808] p-3">
                  <img
                    src={ogImageUrl}
                    alt="Social share preview"
                    className="h-20 w-32 rounded-[4px] object-cover"
                  />
                  <Text variant="caption">OpenGraph card preview</Text>
                </div>
              ) : null}
            </div>

            <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
              <input
                type="checkbox"
                checked={noIndex}
                onChange={(e) => setNoIndex(e.target.checked)}
                className="h-4 w-4 accent-[#D4AF37]"
              />
              <span>Set robots noindex on this page</span>
            </label>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                isLoading={saving || uploading}
              >
                Save SEO Metadata
              </Button>
            </div>
          </form>
        </Surface>
      )}
    </div>
  );
}
