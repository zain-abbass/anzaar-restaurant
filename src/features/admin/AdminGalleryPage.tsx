import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  Input,
  Surface,
  Text,
} from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { GALLERY_CATEGORIES, type GalleryFilterCategory } from '@/src/data/gallery';
import {
  createGalleryImage,
  deleteGalleryImage,
  type GalleryRow,
  listGalleryImages,
  uploadMediaAsset,
} from '@/src/lib/admin/service';
import { cn } from '@/src/lib/utils';

const ASPECT_OPTIONS: readonly GalleryRow['aspect_ratio'][] = [
  '16:9',
  '3:2',
  '4:3',
  '4:5',
  '3:4',
  '1:1',
];

export function AdminGalleryPage() {
  const { refreshPublicContent } = useSiteContent();
  const [photos, setPhotos] = useState<readonly GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<GalleryFilterCategory>('all');

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<GalleryRow['category']>('interior');
  const [aspectRatio, setAspectRatio] = useState<GalleryRow['aspect_ratio']>('4:3');
  const [imageUrl, setImageUrl] = useState('');
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GalleryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPhotos(await listGalleryImages());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const filteredPhotos = useMemo(() => {
    if (activeFilter === 'all') return photos;
    return photos.filter((p) => p.category === activeFilter);
  }, [photos, activeFilter]);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);
    setError(null);

    try {
      const uploaded = await uploadMediaAsset(file, 'gallery');
      setImageUrl(uploaded.publicUrl);
      setStoragePath(uploaded.storagePath);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Storage upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await createGalleryImage({
        title,
        caption,
        category,
        aspect_ratio: aspectRatio,
        image_url: imageUrl,
        storage_path: storagePath,
        is_published: true,
        display_order: photos.length + 1,
      });

      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(`Added "${title.trim()}" to the public Gallery.`);
      setTitle('');
      setCaption('');
      setImageUrl('');
      setStoragePath(null);
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
        setLocalPreview(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save gallery photograph.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteGalleryImage(deleteTarget);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(`Removed "${deleteTarget.title}" from Gallery and Storage.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete gallery photo.'
      );
    } finally {
      setDeleting(false);
    }
  }

  const previewSource = imageUrl || localPreview;

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-[#34312A] pb-6">
        <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
          Module 5 · Media &amp; Photography
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
          Gallery
        </h1>
        <Text variant="muted">
          Upload restaurant photographs directly to Supabase Storage and manage
          images shown on the customer Gallery page.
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

      <Surface tone="card" padding="lg" accentBorder className="space-y-5">
        <h2 className="font-serif text-2xl font-medium text-[#FFFFFF]">
          Upload New Photograph
        </h2>

        <form onSubmit={handleCreate} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Photo Title"
                  placeholder="Rooftop Evening Lights"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="gallery-category"
                    className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                  >
                    Category
                  </label>
                  <select
                    id="gallery-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as GalleryRow['category'])
                    }
                    className="min-h-[46px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
                  >
                    {GALLERY_CATEGORIES.filter((c) => c.id !== 'all').map(
                      (cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Input
                    label="Caption"
                    placeholder="Candlelit seating overlooking College Road..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="gallery-aspect"
                    className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                  >
                    Aspect Ratio
                  </label>
                  <select
                    id="gallery-aspect"
                    value={aspectRatio}
                    onChange={(e) =>
                      setAspectRatio(
                        e.target.value as GalleryRow['aspect_ratio']
                      )
                    }
                    className="min-h-[46px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
                  >
                    {ASPECT_OPTIONS.map((ar) => (
                      <option key={ar} value={ar}>
                        {ar}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Input
                    label="Image URL (Auto-filled after upload or paste safe URL)"
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setStoragePath(null);
                    }}
                    required
                  />
                </div>
                <label className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] border border-[#D4AF37]/55 bg-[#080808] px-4 py-2.5 font-sans text-xs font-semibold text-[#F1CC69] hover:bg-[#D4AF37] hover:text-[#080808] cursor-pointer whitespace-nowrap">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploading ? 'Uploading...' : 'Choose Image File'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={(e) => void handleFileSelect(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-[8px] border border-dashed border-[#34312A] bg-[#080808] p-4 lg:col-span-4">
              {previewSource ? (
                <img
                  src={previewSource}
                  alt={title || 'Upload preview'}
                  className="max-h-48 w-auto rounded-[4px] object-contain"
                />
              ) : (
                <Text variant="muted" className="text-center">
                  Select a WebP, JPG, or PNG file (max 5 MB) to preview before
                  publishing.
                </Text>
              )}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            isLoading={saving || uploading}
          >
            Publish to Gallery
          </Button>
        </form>
      </Surface>

      <div className="flex flex-wrap items-center gap-2">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveFilter(cat.id)}
            className={cn(
              'min-h-[36px] rounded-[4px] border px-3.5 py-1.5 font-sans text-xs font-medium cursor-pointer',
              activeFilter === cat.id
                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                : 'border-[#34312A] bg-[#101010] text-[#D0CCC4] hover:border-[#D4AF37]/50'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">Loading gallery photos from Supabase...</Text>
        </Surface>
      ) : filteredPhotos.length === 0 ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">
            No gallery photographs found in this filter.
          </Text>
        </Surface>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo) => (
            <Surface
              key={photo.id}
              tone="card"
              padding="none"
              className="flex flex-col overflow-hidden"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                <img
                  src={photo.image_url}
                  alt={photo.caption || photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div className="space-y-1">
                  <span className="font-sans text-[11px] font-medium tracking-[0.08em] text-[#D4AF37] uppercase">
                    {photo.category} · {photo.aspect_ratio}
                  </span>
                  <h3 className="font-serif text-lg font-medium text-[#FFFFFF]">
                    {photo.title}
                  </h3>
                  <p className="font-sans text-xs text-[#A39D93] line-clamp-2">
                    {photo.caption}
                  </p>
                </div>

                <div className="flex justify-end border-t border-[#34312A] pt-3">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(photo)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[4px] border border-[#E07670]/45 px-3 py-1.5 font-sans text-xs font-semibold text-[#E07670] hover:bg-[#E07670] hover:text-[#080808] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </Surface>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Image"
        description={`Remove "${deleteTarget?.title ?? ''}" from the restaurant gallery${
          deleteTarget?.storage_path ? ' and delete its stored file' : ''
        }?`}
        confirmLabel="Delete Image"
        isBusy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
