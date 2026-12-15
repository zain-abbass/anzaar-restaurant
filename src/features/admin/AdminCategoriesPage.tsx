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
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  Input,
  Surface,
  Text,
} from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  type CategoryRow,
  deleteCategory,
  listCategories,
  listProducts,
  type ProductRow,
  uploadMediaAsset,
  upsertCategory,
} from '@/src/lib/admin/service';

interface CategoryFormState {
  readonly isEditing: boolean;
  readonly id: string;
  readonly name: string;
  readonly item_range: string;
  readonly subtitle: string;
  readonly cover_image_url: string;
  readonly display_order: string;
  readonly is_active: boolean;
}

const EMPTY_CATEGORY: CategoryFormState = {
  isEditing: false,
  id: '',
  name: '',
  item_range: 'Items',
  subtitle: '',
  cover_image_url: '',
  display_order: '0',
  is_active: true,
};

export function AdminCategoriesPage() {
  const { refreshPublicContent } = useSiteContent();
  const [categories, setCategories] = useState<readonly CategoryRow[]>([]);
  const [products, setProducts] = useState<readonly ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_CATEGORY);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods] = await Promise.all([
        listCategories(),
        listProducts(),
      ]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load categories.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const productCountByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.category_id, (map.get(p.category_id) ?? 0) + 1);
    }
    return map;
  }, [products]);

  function openCreate() {
    setError(null);
    setSuccess(null);
    setForm({
      ...EMPTY_CATEGORY,
      display_order: String(categories.length + 1),
    });
    setEditorOpen(true);
  }

  function openEdit(cat: CategoryRow) {
    setError(null);
    setSuccess(null);
    setForm({
      isEditing: true,
      id: cat.id,
      name: cat.name,
      item_range: cat.item_range,
      subtitle: cat.subtitle,
      cover_image_url: cat.cover_image_url ?? '',
      display_order: String(cat.display_order),
      is_active: cat.is_active,
    });
    setEditorOpen(true);
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { publicUrl } = await uploadMediaAsset(file, 'categories');
      setForm((prev) => ({ ...prev, cover_image_url: publicUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await upsertCategory({
        id: form.isEditing ? form.id : form.id || undefined,
        name: form.name,
        item_range: form.item_range,
        subtitle: form.subtitle,
        cover_image_url: form.cover_image_url || null,
        display_order: Number.parseInt(form.display_order, 10) || 0,
        is_active: form.is_active,
      });

      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(
        form.isEditing
          ? `Updated category "${form.name.trim()}".`
          : `Created category "${form.name.trim()}".`
      );
      setEditorOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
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
      await deleteCategory(deleteTarget.id);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete category.'
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#34312A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
            Module 3 · Menu Structure
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
            Categories
          </h1>
          <Text variant="muted">
            Organize menu groups cleanly while protecting assigned product
            relationships.
          </Text>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={openCreate}
        >
          Create Category
        </Button>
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

      {editorOpen && (
        <Surface tone="card" padding="lg" accentBorder className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#34312A] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#FFFFFF]">
              {form.isEditing ? `Edit ${form.name}` : 'New Menu Category'}
            </h2>
            <button
              type="button"
              aria-label="Close category form"
              onClick={() => setEditorOpen(false)}
              className="text-[#A39D93] hover:text-[#FFFFFF] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Category Name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
              <Input
                label="Slug / ID"
                placeholder="auto-generated if blank"
                value={form.id}
                disabled={form.isEditing}
                helperText={
                  form.isEditing
                    ? 'ID cannot be edited once products link to it.'
                    : 'Lowercase URL slug (optional).'
                }
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, id: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Range Label"
                placeholder="Items #01–#08"
                value={form.item_range}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, item_range: e.target.value }))
                }
              />
              <Input
                label="Subtitle"
                value={form.subtitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                }
              />
              <Input
                label="Sort Order"
                type="number"
                min={0}
                value={form.display_order}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    display_order: e.target.value,
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input
                  label="Cover Image URL (Optional)"
                  value={form.cover_image_url}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      cover_image_url: e.target.value,
                    }))
                  }
                />
                <label className="inline-flex items-center gap-2 rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Cover Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={(e) => void handleCoverUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.cover_image_url ? (
                <div className="flex items-center gap-4 rounded-[6px] border border-[#34312A] bg-[#080808] p-3">
                  <img
                    src={form.cover_image_url}
                    alt={form.name || 'Category cover'}
                    className="h-16 w-16 rounded-[4px] object-cover"
                  />
                  <Text variant="caption">Cover preview</Text>
                </div>
              ) : null}
            </div>

            <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                }
                className="h-4 w-4 accent-[#D4AF37]"
              />
              <span>Visible on Customer Menu</span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="primary" size="md" isLoading={saving}>
                {form.isEditing ? 'Update Category' : 'Create Category'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setEditorOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Surface>
      )}

      {loading ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">Loading categories from Supabase...</Text>
        </Surface>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.map((cat) => {
            const linkedCount = productCountByCategory.get(cat.id) ?? 0;
            return (
              <Surface
                key={cat.id}
                tone="card"
                padding="md"
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-sans text-xs text-[#D4AF37]">
                      {cat.item_range || cat.id}
                      {!cat.is_active ? ' · Hidden' : ''}
                    </span>
                    <h2 className="font-serif text-2xl font-medium text-[#FFFFFF]">
                      {cat.name}
                    </h2>
                    <Text variant="muted">{cat.subtitle}</Text>
                  </div>

                  <span className="rounded-[4px] border border-[#34312A] bg-[#080808] px-2.5 py-1 font-sans text-xs text-[#D0CCC4] tabular-figures shrink-0">
                    {linkedCount} {linkedCount === 1 ? 'Product' : 'Products'}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[#34312A] pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => openEdit(cat)}
                  >
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-[#E07670]/45 bg-transparent px-3.5 py-2 font-sans text-xs font-semibold text-[#E07670] hover:bg-[#E07670] hover:text-[#080808] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </Surface>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={
          deleteTarget && (productCountByCategory.get(deleteTarget.id) ?? 0) > 0
            ? `"${deleteTarget.name}" still has ${productCountByCategory.get(deleteTarget.id)} assigned product(s). Attempting deletion will fail until products are moved or deleted.`
            : `Are you sure you want to delete "${deleteTarget?.name ?? ''}"?`
        }
        confirmLabel="Confirm Delete"
        isBusy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
