import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import { BRAND_IDENTITY } from '@/src/config/brand';
import { SITE_CONFIG } from '@/src/config/site';
import { Button, Input, Surface, Text, Textarea } from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  fetchRestaurantSettings,
  saveRestaurantSettings,
} from '@/src/lib/admin/service';

interface SettingsFormState {
  readonly restaurant_name: string;
  readonly tagline: string;
  readonly address_line: string;
  readonly phone_display: string;
  readonly whatsapp_number: string;
  readonly email: string;
  readonly hours_regular: string;
  readonly hours_friday: string;
  readonly pricing_policy_note: string;
  readonly delivery_charge_pkr: string;
  readonly delivery_charge_note: string;
  readonly google_maps_url: string;
  readonly instagram_url: string;
  readonly facebook_url: string;
}

const DEFAULT_FORM: SettingsFormState = {
  restaurant_name: SITE_CONFIG.brand.name,
  tagline: SITE_CONFIG.brand.tagline,
  address_line: SITE_CONFIG.contact.addressLine,
  phone_display: SITE_CONFIG.contact.phoneDisplay,
  whatsapp_number: SITE_CONFIG.contact.whatsappNumber,
  email: SITE_CONFIG.contact.email,
  hours_regular: SITE_CONFIG.contact.hoursRegular,
  hours_friday: SITE_CONFIG.contact.hoursFriday,
  pricing_policy_note: BRAND_IDENTITY.pricingPolicyNote,
  delivery_charge_pkr:
    SITE_CONFIG.ordering.deliveryChargePkr !== null
      ? String(SITE_CONFIG.ordering.deliveryChargePkr)
      : '',
  delivery_charge_note: SITE_CONFIG.ordering.deliveryChargeNote,
  google_maps_url: SITE_CONFIG.contact.googleMapsUrl,
  instagram_url: SITE_CONFIG.social.instagram,
  facebook_url: SITE_CONFIG.social.facebook,
};

export function AdminSettingsPage() {
  const { refreshPublicContent } = useSiteContent();
  const [form, setForm] = useState<SettingsFormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const existing = await fetchRestaurantSettings();
      if (existing) {
        setForm({
          restaurant_name: existing.restaurant_name,
          tagline: existing.tagline,
          address_line: existing.address_line,
          phone_display: existing.phone_display,
          whatsapp_number: existing.whatsapp_number,
          email: existing.email,
          hours_regular: existing.hours_regular,
          hours_friday: existing.hours_friday,
          pricing_policy_note: existing.pricing_policy_note,
          delivery_charge_pkr:
            existing.delivery_charge_pkr !== null
              ? String(existing.delivery_charge_pkr)
              : '',
          delivery_charge_note: existing.delivery_charge_note,
          google_maps_url: existing.google_maps_url,
          instagram_url: existing.instagram_url,
          facebook_url: existing.facebook_url,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load restaurant settings.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const parsedDelivery =
      form.delivery_charge_pkr.trim() === ''
        ? null
        : Number.parseInt(form.delivery_charge_pkr, 10);

    try {
      await saveRestaurantSettings({
        restaurant_name: form.restaurant_name,
        tagline: form.tagline,
        address_line: form.address_line,
        phone_display: form.phone_display,
        whatsapp_number: form.whatsapp_number,
        email: form.email,
        hours_regular: form.hours_regular,
        hours_friday: form.hours_friday,
        pricing_policy_note: form.pricing_policy_note,
        delivery_charge_pkr:
          parsedDelivery !== null && !Number.isNaN(parsedDelivery)
            ? parsedDelivery
            : null,
        delivery_charge_note: form.delivery_charge_note,
        google_maps_url: form.google_maps_url,
        instagram_url: form.instagram_url,
        facebook_url: form.facebook_url,
      });

      await refreshPublicContent();
      setSuccess(
        'Restaurant settings updated and synced across Header, Footer, Contact, Reservations, and WhatsApp Checkout.'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save restaurant settings.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1 border-b border-[#34312A] pb-6">
        <p className="font-sans text-xs font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
          Module 6 · Brand &amp; Operations
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#FFFFFF]">
          Restaurant Settings
        </h1>
        <Text variant="muted">
          Manage name, address, opening hours, contact phone, WhatsApp order
          routing number, and delivery pricing.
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

      {loading ? (
        <Surface tone="card" padding="lg">
          <Text variant="muted">Loading restaurant settings...</Text>
        </Surface>
      ) : (
        <Surface tone="card" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Restaurant Name"
                value={form.restaurant_name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    restaurant_name: e.target.value,
                  }))
                }
                required
              />
              <Input
                label="Tagline"
                value={form.tagline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tagline: e.target.value }))
                }
                required
              />
            </div>

            <Input
              label="Complete Address"
              value={form.address_line}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, address_line: e.target.value }))
              }
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Display Phone"
                value={form.phone_display}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    phone_display: e.target.value,
                  }))
                }
                required
              />
              <Input
                label="WhatsApp Number (Country + Digits)"
                helperText="Used for all WhatsApp order & reservation links (e.g. 923314333355)"
                value={form.whatsapp_number}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsapp_number: e.target.value,
                  }))
                }
                required
              />
              <Input
                label="Contact Email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Regular Opening Hours"
                value={form.hours_regular}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    hours_regular: e.target.value,
                  }))
                }
              />
              <Input
                label="Friday Opening Hours"
                value={form.hours_friday}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    hours_friday: e.target.value,
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Fixed Delivery Charge (PKR — Leave empty if variable)"
                type="number"
                min={0}
                placeholder="e.g. 200 or blank"
                value={form.delivery_charge_pkr}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    delivery_charge_pkr: e.target.value,
                  }))
                }
              />
              <Input
                label="Delivery Note"
                value={form.delivery_charge_note}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    delivery_charge_note: e.target.value,
                  }))
                }
              />
            </div>

            <Textarea
              label="Menu Pricing Policy Note"
              rows={2}
              value={form.pricing_policy_note}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  pricing_policy_note: e.target.value,
                }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Google Maps URL"
                value={form.google_maps_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    google_maps_url: e.target.value,
                  }))
                }
              />
              <Input
                label="Instagram URL"
                value={form.instagram_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    instagram_url: e.target.value,
                  }))
                }
              />
              <Input
                label="Facebook URL"
                value={form.facebook_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    facebook_url: e.target.value,
                  }))
                }
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                isLoading={saving}
              >
                Save Restaurant Settings
              </Button>
            </div>
          </form>
        </Surface>
      )}
    </div>
  );
}
