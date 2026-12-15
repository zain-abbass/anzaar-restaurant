import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from 'lucide-react';
import {
  Button,
  Container,
  Heading,
  Input,
  PageHero,
  RestaurantImage,
  Reveal,
  Section,
  Surface,
  Text,
  Textarea,
} from '@/src/components/ui';
import { MEDIA_ASSETS } from '@/src/config/media';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { getSupabaseClient } from '@/src/lib/supabase';
import type { FieldErrors } from '@/src/lib/validation/primitives';
import {
  getLocalTodayIsoDate,
  type ReservationField,
  validateReservationInput,
} from '@/src/lib/validation/schemas';
import type { CreateReservationInput, SeatingPreference } from '@/src/types';

const SEATING_OPTIONS: readonly {
  readonly value: SeatingPreference;
  readonly label: string;
}[] = [
  { value: 'main-dining', label: 'Main Dining Hall (Chandelier Seating)' },
  { value: 'private-lounge', label: 'Private Velvet Lounge' },
  { value: 'family-hall', label: 'Family Dining Section' },
  { value: 'outdoor-courtyard', label: 'Rooftop Open-Air Terrace' },
];

const TIME_SLOTS: readonly string[] = [
  '12:30 PM',
  '01:30 PM',
  '02:30 PM',
  '04:00 PM',
  '06:00 PM',
  '07:30 PM',
  '08:30 PM',
  '09:30 PM',
  '10:15 PM',
];

/**
 * Dedicated Reservations page (/reservations) validating bookings cleanly
 * via validateReservationInput and handing off directly to Anzaar WhatsApp Desk.
 */
export function ReservationsPage() {
  const { settings, buildDynamicWhatsAppUrl } = useSiteContent();
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [partySize, setPartySize] = useState('4');
  const [reservationDate, setReservationDate] = useState(getLocalTodayIsoDate);
  const [timeSlot, setTimeSlot] = useState('08:30 PM');
  const [seatingPreference, setSeatingPreference] =
    useState<SeatingPreference>('main-dining');
  const [specialRequests, setSpecialRequests] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<ReservationField>>({});
  const [submittedRequest, setSubmittedRequest] = useState<{
    readonly referenceCode: string;
    readonly storedInDb: boolean;
    readonly input: CreateReservationInput;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const parsedParty = Number.parseInt(partySize, 10);
    const candidate: CreateReservationInput = {
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim() || undefined,
      partySize: Number.isNaN(parsedParty) ? 0 : parsedParty,
      reservationDate,
      timeSlot,
      seatingPreference,
      specialRequests: specialRequests.trim() || undefined,
    };

    const validation = validateReservationInput(candidate);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    const code = `ANZ-${Math.floor(100000 + Math.random() * 900000)}`;
    let storedInDb = false;

    try {
      const client = getSupabaseClient();
      if (client) {
        const { error } = await client.from('reservations').insert({
          reference_code: code,
          guest_name: validation.data.guestName,
          guest_phone: validation.data.guestPhone,
          guest_email: validation.data.guestEmail ?? null,
          party_size: validation.data.partySize,
          reservation_date: validation.data.reservationDate,
          time_slot: validation.data.timeSlot,
          seating_preference: validation.data.seatingPreference,
          special_requests: validation.data.specialRequests ?? null,
          status: 'pending',
        });
        if (!error) {
          storedInDb = true;
        }
      }

      setSubmittedRequest({
        referenceCode: code,
        storedInDb,
        input: validation.data,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setSubmittedRequest(null);
    setErrors({});
  }

  const seatingLabel =
    SEATING_OPTIONS.find(
      (opt) => opt.value === submittedRequest?.input.seatingPreference
    )?.label ?? 'Main Dining Hall';

  const whatsappBookingMessage = submittedRequest
    ? [
        `Assalam-o-Alaikum Anzaar Restaurant, I would like to confirm my table reservation request (${submittedRequest.referenceCode}):`,
        `Guest: ${submittedRequest.input.guestName}`,
        `Phone: ${submittedRequest.input.guestPhone}`,
        `Guests: ${submittedRequest.input.partySize}`,
        `Date: ${submittedRequest.input.reservationDate}`,
        `Time: ${submittedRequest.input.timeSlot}`,
        `Seating: ${seatingLabel}`,
        submittedRequest.input.specialRequests
          ? `Notes: ${submittedRequest.input.specialRequests}`
          : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <>
      <PageHero
        media={MEDIA_ASSETS.seatingCenterAisle}
        eyebrow="TABLE RESERVATIONS · DASKA"
        title={
          <>
            Reserve Your <span className="text-[#D4AF37]">Table</span>
          </>
        }
        description="Book family dinners, evening lounge tables, or private celebrations at Zellbury Rooftop. Requests are confirmed directly with our reception desk on WhatsApp or phone."
      />

      <Section tone="secondary" spacing="xl">
        <Container width="wide">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-7">
              {submittedRequest ? (
                <Surface
                  tone="card"
                  padding="lg"
                  accentBorder
                  className="space-y-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] border border-[#D4AF37]/45 bg-[#101010] text-[#D4AF37]">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <span className="font-sans text-xs font-medium tracking-[0.14em] text-[#D4AF37] tabular-figures">
                        REQUEST PREPARED · {submittedRequest.referenceCode}
                      </span>
                      <Heading as="h2" size="heading-lg">
                        Reservation Details Ready to Confirm
                      </Heading>
                      <Text variant="muted">
                        Send your prepared booking summary to our reception desk
                        on WhatsApp to lock in your table immediately.
                      </Text>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 rounded-[8px] border border-[#34312A] bg-[#101010] p-5 sm:grid-cols-2">
                    <div>
                      <p className="font-sans text-xs text-[#A39D93]">Guest Name</p>
                      <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                        {submittedRequest.input.guestName}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-xs text-[#A39D93]">Phone Number</p>
                      <p className="font-sans text-sm font-medium text-[#FFFFFF] tabular-figures">
                        {submittedRequest.input.guestPhone}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-xs text-[#A39D93]">Date &amp; Time</p>
                      <p className="font-sans text-sm font-medium text-[#D4AF37] tabular-figures">
                        {submittedRequest.input.reservationDate} ·{' '}
                        {submittedRequest.input.timeSlot}
                      </p>
                    </div>
                    <div>
                      <p className="font-sans text-xs text-[#A39D93]">Party &amp; Seating</p>
                      <p className="font-sans text-sm font-medium text-[#FFFFFF] tabular-figures">
                        {submittedRequest.input.partySize} Guests · {seatingLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <a
                      href={buildDynamicWhatsAppUrl(whatsappBookingMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-3 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:bg-[#F1CC69] whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Confirm via WhatsApp Desk</span>
                    </a>

                    <Button
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto"
                      onClick={handleReset}
                    >
                      Modify Details
                    </Button>
                  </div>
                </Surface>
              ) : (
                <Surface tone="card" padding="lg" className="space-y-6">
                  <div className="space-y-1.5">
                    <Heading as="h2" size="heading-lg">
                      Booking Request Form
                    </Heading>
                    <Text variant="muted">
                      For parties larger than 24 guests or private lounge setups,
                      call{' '}
                      <a
                        href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                        className="text-[#D4AF37] hover:underline tabular-figures"
                      >
                        {settings.phoneDisplay}
                      </a>
                      .
                    </Text>
                  </div>

                  <form
                    onSubmit={(e) => void handleSubmit(e)}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Input
                        label="Full Name"
                        name="guestName"
                        placeholder="e.g. Muhammad Ahmed"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        error={errors.guestName}
                        required
                      />
                      <Input
                        label="Mobile / WhatsApp Number"
                        name="guestPhone"
                        type="tel"
                        placeholder="0300 1234567"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        error={errors.guestPhone}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Input
                        label="Email Address (Optional)"
                        name="guestEmail"
                        type="email"
                        placeholder="name@example.com"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        error={errors.guestEmail}
                      />
                      <Input
                        label="Number of Guests (1–24)"
                        name="partySize"
                        type="number"
                        min={1}
                        max={24}
                        value={partySize}
                        onChange={(e) => setPartySize(e.target.value)}
                        error={errors.partySize}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Input
                        label="Reservation Date"
                        name="reservationDate"
                        type="date"
                        min={getLocalTodayIsoDate()}
                        value={reservationDate}
                        onChange={(e) => setReservationDate(e.target.value)}
                        error={errors.reservationDate}
                        required
                      />

                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="reservation-time-slot"
                          className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                        >
                          Preferred Time
                          <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <select
                          id="reservation-time-slot"
                          value={timeSlot}
                          onChange={(e) => setTimeSlot(e.target.value)}
                          className="min-h-[46px] w-full min-w-0 max-w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-[0.9375rem] text-[#FFFFFF] transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
                        >
                          {TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                        {errors.timeSlot && (
                          <p role="alert" className="font-sans text-xs text-[#E07670]">
                            {errors.timeSlot}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor="seating-preference"
                        className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                      >
                        Seating Area Preference
                      </label>
                      <select
                        id="seating-preference"
                        value={seatingPreference}
                        onChange={(e) =>
                          setSeatingPreference(
                            e.target.value as SeatingPreference
                          )
                        }
                        className="min-h-[46px] w-full min-w-0 max-w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-[0.9375rem] text-[#FFFFFF] transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
                      >
                        {SEATING_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Textarea
                      label="Special Requests or Occasion Notes (Optional)"
                      name="specialRequests"
                      placeholder="Birthday celebration setup, high chair, quiet corner table..."
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      error={errors.specialRequests}
                    />

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full sm:w-auto"
                        isLoading={isSubmitting}
                        leftIcon={
                          <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        }
                      >
                        Prepare Reservation Request
                      </Button>
                    </div>
                  </form>
                </Surface>
              )}
            </Reveal>

            <Reveal delay={0.08} className="space-y-6 lg:col-span-5">
              <Surface tone="card" padding="md" className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Service Hours
                    </h3>
                    <Text variant="muted">{settings.hoursRegular}</Text>
                    <Text variant="muted">{settings.hoursFriday}</Text>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                  <Users
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Celebrations &amp; Group Tables
                    </h3>
                    <Text variant="muted">
                      Dedicated lounge arrangements are available for birthdays,
                      family dinners, and corporate evenings.
                    </Text>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                  <MapPin
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Location
                    </h3>
                    <Text variant="muted">{settings.addressLine}</Text>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                  <Phone
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Direct Reception
                    </h3>
                    <a
                      href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                      className="font-sans text-sm text-[#D0CCC4] tabular-figures hover:text-[#D4AF37]"
                    >
                      {settings.phoneDisplay}
                    </a>
                  </div>
                </div>
              </Surface>

              <RestaurantImage
                src={MEDIA_ASSETS.seatingLongFamilyTable.src}
                alt={MEDIA_ASSETS.seatingLongFamilyTable.alt}
                aspectRatio={MEDIA_ASSETS.seatingLongFamilyTable.aspectRatio}
                scrim="none"
                caption="Group & Family Dining Table · Main Hall, Zellbury Rooftop"
              />

              <RestaurantImage
                src={MEDIA_ASSETS.celebrationArchSetting.src}
                alt={MEDIA_ASSETS.celebrationArchSetting.alt}
                aspectRatio={MEDIA_ASSETS.celebrationArchSetting.aspectRatio}
                scrim="none"
                caption="Private Lounge & Celebration Seating · Advance Setup Available"
              />
            </Reveal>
          </div>
        </Container>
      </Section>
    </>
  );
}
