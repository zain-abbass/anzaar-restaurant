import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Power,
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
  type DealRow,
  deleteDeal,
  listDeals,
  toggleDealPublished,
  toggleDealStatus,
  uploadMediaAsset,
  upsertDeal,
} from '@/src/lib/admin/service';
import {
  type DealScheduleStatus,
  formatDealValidityPeriod,
  fromPktDateTimeLocalInput,
  getDealScheduleStatus,
  parseIsoTimestampMs,
  toPktDateTimeLocalInput,
} from '@/src/lib/deals/schedule';
import { cn } from '@/src/lib/utils';

interface DealFormState {
  readonly id?: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly headline: string;
  readonly description: string;
  readonly highlight_text: string;
  readonly image_url: string;
  readonly image_alt: string;
  readonly cta_label: string;
  readonly cta_path: string;
  readonly is_published: boolean;
  readonly is_active: boolean;
  readonly starts_at_local: string;
  readonly expires_at_local: string;
  readonly display_order: string;
}

const EMPTY_DEAL: DealFormState = {
  eyebrow: 'SEASONAL OFFER',
  title: '',
  headline: '',
  description: '',
  highlight_text: 'College Road Rooftop · Available for Dine-in & Inquiry',
  image_url: '',
  image_alt: '',
  cta_label: 'Reserve a Table',
  cta_path: '/reservations',
  is_published: true,
  is_active: true,
  starts_at_local: '',
  expires_at_local: '',
  display_order: '1',
};

const SCHEDULE_STATUS_META: Readonly<
  Record<DealScheduleStatus, { readonly label: string; readonly colorClass: string }>
> = {
  live: { label: 'Live on Menu', colorClass: 'text-[#F1CC69]' },
  scheduled: { label: 'Scheduled (Upcoming)', colorClass: 'text-[#D4AF37]' },
  expired: { label: 'Expired', colorClass: 'text-[#E07670]' },
  unpublished: { label: 'Unpublished Draft', colorClass: 'text-[#A39D93]' },
  inactive: { label: 'Inactive', colorClass: 'text-[#A39D93]' },
};

export function AdminDealsPage() {
  const { refreshPublicContent } = useSiteContent();
  const [deals, setDeals] = useState<readonly DealRow[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<DealFormState>(EMPTY_DEAL);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyActionKey, setBusyActionKey] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DealRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDeals(await listDeals());
      setNowMs(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load deals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  function openCreate() {
    setError(null);
    setSuccess(null);
    setForm({ ...EMPTY_DEAL, display_order: String(deals.length + 1) });
    setEditorOpen(true);
  }

  function openEdit(deal: DealRow) {
    setError(null);
    setSuccess(null);
    setForm({
      id: deal.id,
      eyebrow: deal.eyebrow,
      title: deal.title,
      headline: deal.headline,
      description: deal.description,
      highlight_text: deal.highlight_text,
      image_url: deal.image_url ?? '',
      image_alt: deal.image_alt ?? '',
      cta_label: deal.cta_label,
      cta_path: deal.cta_path,
      is_published: deal.is_published ?? true,
      is_active: deal.is_active,
      starts_at_local: toPktDateTimeLocalInput(deal.starts_at),
      expires_at_local: toPktDateTimeLocalInput(deal.expires_at),
      display_order: String(deal.display_order),
    });
    setEditorOpen(true);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { publicUrl } = await uploadMediaAsset(file, 'deals');
      setForm((prev) => ({
        ...prev,
        image_url: publicUrl,
        image_alt: prev.image_alt || prev.title || 'Anzaar offer image',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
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
      const startsAtIso = fromPktDateTimeLocalInput(form.starts_at_local);
      const expiresAtIso = fromPktDateTimeLocalInput(form.expires_at_local);

      const startMs = parseIsoTimestampMs(startsAtIso);
      const expiryMs = parseIsoTimestampMs(expiresAtIso);
      if (startMs !== null && expiryMs !== null && expiryMs <= startMs) {
        throw new Error(
          'Expiry date & time must be later than the start date & time.'
        );
      }

      await upsertDeal({
        id: form.id,
        eyebrow: form.eyebrow,
        title: form.title,
        headline: form.headline,
        description: form.description,
        highlight_text: form.highlight_text,
        image_url: form.image_url || null,
        image_alt: form.image_alt || null,
        cta_label: form.cta_label,
        cta_path: form.cta_path,
        is_published: form.is_published,
        is_active: form.is_active,
        starts_at: startsAtIso,
        expires_at: expiresAtIso,
        display_order: Number.parseInt(form.display_order, 10) || 0,
      });

      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(
        form.id
          ? `Updated offer "${form.title.trim()}".`
          : `Created offer "${form.title.trim()}".`
      );
      setEditorOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save deal.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(deal: DealRow) {
    setBusyActionKey(`active-${deal.id}`);
    setError(null);
    setSuccess(null);
    try {
      await toggleDealStatus(deal.id, !deal.is_active);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(
        !deal.is_active
          ? `Activated "${deal.title}".`
          : `Deactivated "${deal.title}" from customer view.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update deal status.'
      );
    } finally {
      setBusyActionKey(null);
    }
  }

  async function handleTogglePublish(deal: DealRow) {
    const nextPublished = !(deal.is_published ?? true);
    setBusyActionKey(`publish-${deal.id}`);
    setError(null);
    setSuccess(null);
    try {
      await toggleDealPublished(deal.id, nextPublished);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(
        nextPublished
          ? `Published "${deal.title}" for scheduled display on Menu.`
          : `Unpublished "${deal.title}" to draft.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update deal publish state.'
      );
    } finally {
      setBusyActionKey(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteDeal(deleteTarget.id);
      await Promise.all([loadData(), refreshPublicContent()]);
      setSuccess(`Deleted offer "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete deal.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#34312A] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
            Module 4 · Scheduled Promotions
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
            Deals &amp; Offers
          </h1>
          <Text variant="muted">
            Create, schedule (PKT · UTC+05:00), publish, deactivate, or delete
            promotional offers displayed on the Menu Page and customer
            notifications.
          </Text>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={openCreate}
        >
          New Deal / Offer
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
              {form.id ? `Edit Offer — ${form.title}` : 'Create Deal or Offer'}
            </h2>
            <button
              type="button"
              aria-label="Close deal form"
              onClick={() => setEditorOpen(false)}
              className="text-[#A39D93] hover:text-[#FFFFFF] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Eyebrow Label"
                value={form.eyebrow}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, eyebrow: e.target.value }))
                }
              />
              <Input
                label="Deal Title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g. Weekend Family Platter"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Discount / Offer Details"
                value={form.headline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, headline: e.target.value }))
                }
                placeholder="e.g. 15% Off Family BBQ Combo · PKR 4,950"
                required
              />
              <Input
                label="Highlight Note"
                value={form.highlight_text}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    highlight_text: e.target.value,
                  }))
                }
              />
            </div>

            <Textarea
              label="Offer Description"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />

            <div className="rounded-[6px] border border-[#34312A] bg-[#080808] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-sans text-xs font-medium tracking-[0.12em] text-[#D4AF37] uppercase">
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  <span>Schedule Window · Pakistan Standard Time (PKT · UTC+05:00)</span>
                </span>
                <span className="font-sans text-xs text-[#A39D93]">
                  Leave blank to start immediately or stay open without auto-expiry
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="deal-starts-at"
                      className="font-sans text-xs font-medium tracking-[0.06em] text-[#D0CCC4]"
                    >
                      Start Date &amp; Time (PKT)
                    </label>
                    {form.starts_at_local && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, starts_at_local: '' }))
                        }
                        className="font-sans text-xs text-[#A39D93] hover:text-[#D4AF37] cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="deal-starts-at"
                    type="datetime-local"
                    value={form.starts_at_local}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        starts_at_local: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-[4px] border border-[#34312A] bg-[#101010] px-3 py-2 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="deal-expires-at"
                      className="font-sans text-xs font-medium tracking-[0.06em] text-[#D0CCC4]"
                    >
                      Expiry Date &amp; Time (PKT)
                    </label>
                    {form.expires_at_local && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, expires_at_local: '' }))
                        }
                        className="font-sans text-xs text-[#A39D93] hover:text-[#D4AF37] cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="deal-expires-at"
                    type="datetime-local"
                    value={form.expires_at_local}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        expires_at_local: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-[4px] border border-[#34312A] bg-[#101010] px-3 py-2 font-sans text-sm text-[#FFFFFF] focus-visible:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Button Label"
                value={form.cta_label}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, cta_label: e.target.value }))
                }
              />
              <Input
                label="Button Link"
                value={form.cta_path}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, cta_path: e.target.value }))
                }
              />
              <Input
                label="Display Order"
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
                  label="Promotional Image URL (Optional)"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                />
                <label className="inline-flex items-center gap-2 rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-xs font-medium text-[#D0CCC4] hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{uploading ? 'Uploading...' : 'Upload Offer Image'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploading}
                    onChange={(e) => void handleImageUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.image_url ? (
                <div className="flex items-center gap-4 rounded-[6px] border border-[#34312A] bg-[#080808] p-3">
                  <img
                    src={form.image_url}
                    alt={form.image_alt || form.title || 'Offer preview'}
                    className="h-20 w-20 rounded-[4px] object-cover"
                  />
                  <Text variant="caption">Offer preview</Text>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_published: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Published for Customer Display</span>
              </label>

              <label className="inline-flex items-center gap-2 font-sans text-sm text-[#D0CCC4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Active Promotion</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="primary" size="md" isLoading={saving}>
                {form.id ? 'Save Offer' : 'Create Offer'}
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
          <Text variant="muted">Loading promotional deals from Supabase...</Text>
        </Surface>
      ) : deals.length === 0 ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">
            No deals configured yet. Create a scheduled or immediate offer above
            to display it on the Menu Page.
          </Text>
        </Surface>
      ) : (
        <div className="space-y-4">
          {deals.map((deal) => {
            const status = getDealScheduleStatus(deal, nowMs);
            const statusMeta = SCHEDULE_STATUS_META[status];
            const validitySummary = formatDealValidityPeriod(
              deal.starts_at,
              deal.expires_at
            );
            const isPublished = deal.is_published ?? true;

            return (
              <Surface key={deal.id} tone="card" padding="md" className="space-y-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-4">
                    {deal.image_url && (
                      <img
                        src={deal.image_url}
                        alt={deal.image_alt ?? deal.title}
                        className="h-20 w-24 shrink-0 rounded-[4px] object-cover"
                      />
                    )}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-xs">
                        <span
                          className={cn(
                            'font-semibold tracking-[0.04em] uppercase',
                            statusMeta.colorClass
                          )}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="text-[#6E685F]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#A39D93]">
                          {isPublished ? 'Published' : 'Unpublished'}
                        </span>
                        <span className="text-[#6E685F]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#A39D93]">
                          {deal.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-[#6E685F]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#A39D93]">{deal.eyebrow}</span>
                      </div>

                      <h2 className="font-serif text-2xl font-medium text-[#FFFFFF]">
                        {deal.title}
                      </h2>

                      <p className="font-sans text-sm text-[#D4AF37]">
                        {deal.headline}
                      </p>

                      {deal.description && (
                        <Text variant="muted">{deal.description}</Text>
                      )}

                      <p className="font-sans text-xs text-[#D0CCC4] tabular-figures">
                        {validitySummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      isLoading={busyActionKey === `publish-${deal.id}`}
                      leftIcon={
                        isPublished ? (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        )
                      }
                      onClick={() => void handleTogglePublish(deal)}
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      isLoading={busyActionKey === `active-${deal.id}`}
                      leftIcon={<Power className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => void handleToggleActive(deal)}
                    >
                      {deal.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => openEdit(deal)}
                    >
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(deal)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] border border-[#E07670]/45 bg-transparent px-3.5 py-2 font-sans text-xs font-semibold text-[#E07670] hover:bg-[#E07670] hover:text-[#080808] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </Surface>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Deal"
        description={`Remove promotional offer "${deleteTarget?.title ?? ''}"?`}
        confirmLabel="Delete Offer"
        isBusy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
