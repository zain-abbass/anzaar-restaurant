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
  Search,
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
  Textarea,
} from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  type CategoryRow,
  deleteProduct,
  listCategories,
  listProducts,
  type ProductRow,
  uploadMediaAsset,
  upsertProduct,
} from '@/src/lib/admin/service';
import { formatCurrencyPkr } from '@/src/lib/utils';

interface ProductFormState {
  readonly id?: string;
  readonly menu_number: string;
  readonly category_id: string;
  readonly name: string;
  readonly description: string;
  readonly price_pkr: string;
  readonly portion_note: string;
  readonly featured_label: string;
  readonly image_url: string;
  readonly image_alt: string;
  readonly is_featured: boolean;
  readonly is_available: boolean;
  readonly display_order: string;
}

function createEmptyProductForm(defaultCategoryId: string): ProductFormState {
  return {
    menu_number: '121',
    category_id: defaultCategoryId,
    name: '',
    description: '',
    price_pkr: '0',
    portion_note: '',
    featured_label: '',
    image_url: '',
    image_alt: '',
    is_featured: false,
    is_available: true,
    display_order: '0',
  };
}

export function AdminProductsPage() {
  const { refreshPublicContent } = useSiteContent();
  const [products, setProducts] = useState<readonly ProductRow[]>([]);
  const [categories, setCategories] = useState<readonly CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() =>
    createEmptyProductForm('')
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prods, cats] = await Promise.all([
        listProducts(),
        listCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        String(p.menu_number).includes(q.replace(/^#/, ''))
      );
    });
  }, [products, categoryFilter, searchQuery]);

  function openCreateModal() {
    setSuccess(null);
    setError(null);
    setForm(createEmptyProductForm(categories[0]?.id ?? ''));
    setEditorOpen(true);
  }

  function openEditModal(product: ProductRow) {
    setSuccess(null);
    setError(null);
    setForm({
      id: product.id,
      menu_number: String(product.menu_number),
      category_id: product.category_id,
      name: product.name,
      description: product.description,
      price_pkr: String(product.price_pkr),
      portion_note: product.portion_note ?? '',
      featured_label: product.featured_label ?? '',
      image_url: product.image_url ?? '',
      image_alt: product.image_alt ?? '',
      is_featured: product.is_featured,
      is_available: product.is_available,
      display_order: String(product.display_order),
    });
    setEditorOpen(true);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const { publicUrl } = await uploadMediaAsset(file, 'products');
      setForm((prev) => ({
        ...prev,
        image_url: publicUrl,
        image_alt: prev.image_alt || prev.name || file.name,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await upsertProduct({
        id: form.id,
        menu_number: Number.parseInt(form.menu_number, 10) || 0,
        category_id: form.category_id,
        name: form.name,
        description: form.description,
        price_pkr: Number.parseInt(form.price_pkr, 10) || 0,
        portion_note: form.portion_note || null,
        featured_label: form.featured_label || null,
        image_url: form.image_url || null,
        image_alt: form.image_alt || null,
        is_featured: form.is_featured,
        is_available: form.is_available,
        display_order: Number.parseInt(form.display_order, 10) || 0,
      });

      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(
        form.id
          ? `Updated "${form.name.trim()}" and synced website menu.`
          : `Added "${form.name.trim()}" to the live website menu.`
      );
      setEditorOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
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
      await deleteProduct(deleteTarget.id);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(`Deleted "${deleteTarget.name}" from menu.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete product.'
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#34312A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
            Module 2 · Culinary Catalog
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
            Products
          </h1>
          <Text variant="muted">
            Add, update, feature, or remove dishes shown on the customer Menu
            and Homepage.
          </Text>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={openCreateModal}
          disabled={categories.length === 0}
        >
          Add Product
        </Button>
      </div>

      {categories.length === 0 && !loading && (
        <div className="rounded-[6px] border border-[#D4AF37]/40 bg-[#181818] px-4 py-3 text-sm text-[#F1CC69]">
          Create at least one Category first (or sync the starter catalog from
          Dashboard) before adding products.
        </div>
      )}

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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39D93]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products or #number..."
            aria-label="Search admin products"
            className="min-h-[42px] w-full rounded-[4px] border border-[#34312A] bg-[#101010] pl-10 pr-4 py-2 font-sans text-sm text-[#FFFFFF] placeholder:text-[#A39D93] focus-visible:border-[#D4AF37]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter products by category"
          className="min-h-[42px] rounded-[4px] border border-[#34312A] bg-[#101010] px-3.5 py-2 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {editorOpen && (
        <Surface tone="card" padding="lg" accentBorder className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#34312A] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#FFFFFF]">
              {form.id ? `Edit Product — ${form.name}` : 'Create New Product'}
            </h2>
            <button
              type="button"
              aria-label="Close product form"
              onClick={() => setEditorOpen(false)}
              className="text-[#A39D93] hover:text-[#FFFFFF] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Dish Name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
              />
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="product-category-select"
                  className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                >
                  Category <span className="text-[#D4AF37]">*</span>
                </label>
                <select
                  id="product-category-select"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category_id: e.target.value }))
                  }
                  required
                  className="min-h-[46px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Price (PKR)"
                type="number"
                min={0}
                value={form.price_pkr}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price_pkr: e.target.value }))
                }
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Menu Number (#)"
                type="number"
                min={0}
                value={form.menu_number}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, menu_number: e.target.value }))
                }
              />
              <Input
                label="Portion Note (Optional)"
                placeholder="Half PKR 1,690 · Full PKR 2,790"
                value={form.portion_note}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, portion_note: e.target.value }))
                }
              />
              <Input
                label="Featured Badge (Optional)"
                placeholder="Chef Selection"
                value={form.featured_label}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    featured_label: e.target.value,
                  }))
                }
              />
            </div>

            <Textarea
              label="Description"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input
                  label="Dish Image URL"
                  placeholder="https://... or /optimized/..."
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                />
                <label className="inline-flex items-center gap-2 rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>
                    {uploadingImage
                      ? 'Uploading to Storage...'
                      : 'Upload Image to Storage'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploadingImage}
                    onChange={(e) => void handleImageUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.image_url ? (
                <div className="flex items-center gap-4 rounded-[6px] border border-[#34312A] bg-[#080808] p-3">
                  <img
                    src={form.image_url}
                    alt={form.image_alt || form.name || 'Preview'}
                    className="h-20 w-20 rounded-[4px] object-cover"
                  />
                  <Text variant="caption">Live dish image preview</Text>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-[#34312A] pt-4">
              <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_available}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_available: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Available on Menu</span>
              </label>

              <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_featured: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Feature on Homepage</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="primary" size="md" isLoading={saving}>
                {form.id ? 'Save Changes' : 'Create Product'}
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
          <Text variant="muted">Loading menu products from Supabase...</Text>
        </Surface>
      ) : filteredProducts.length === 0 ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">
            No products found matching your current filter.
          </Text>
        </Surface>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredProducts.map((product) => (
            <Surface
              key={product.id}
              tone="card"
              padding="md"
              className="flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3.5">
                  {product.image_url && (
                    <img
                      src={product.image_url}
                      alt={product.image_alt ?? product.name}
                      className="h-16 w-16 shrink-0 rounded-[4px] object-cover"
                    />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-sans text-xs text-[#A39D93] tabular-figures">
                        #{product.menu_number}
                      </span>
                      <h2 className="font-serif text-xl font-medium text-[#FFFFFF]">
                        {product.name}
                      </h2>
                    </div>
                    <p className="font-sans text-xs text-[#D4AF37]">
                      {categoryNameMap.get(product.category_id) ??
                        product.category_id}
                      {product.is_featured ? ' · Featured' : ''}
                      {!product.is_available ? ' · Hidden' : ''}
                    </p>
                    <p className="font-sans text-xs text-[#A39D93] line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </div>

                <span className="font-serif text-lg font-bold text-[#D4AF37] tabular-figures shrink-0">
                  {formatCurrencyPkr(product.price_pkr)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#34312A] pt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => openEditModal(product)}
                >
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(product)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-[#E07670]/45 bg-transparent px-3.5 py-2 font-sans text-xs font-semibold text-[#E07670] hover:bg-[#E07670] hover:text-[#080808] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </Surface>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name ?? ''}" from the restaurant menu?`}
        confirmLabel="Delete Product"
        isBusy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
