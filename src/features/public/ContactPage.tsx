import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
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
import { SITE_CONFIG } from '@/src/config/site';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { isSafeAssetUrl } from '@/src/lib/admin/service';
import type { FieldErrors } from '@/src/lib/validation/primitives';
import {
  type InquiryField,
  validateContactInquiryInput,
} from '@/src/lib/validation/schemas';
import type { CreateContactInquiryInput, InquirySubject } from '@/src/types';

const SUBJECT_OPTIONS: readonly {
  readonly value: InquirySubject;
  readonly label: string;
}[] = [
  { value: 'general', label: 'General Question' },
  { value: 'private-dining', label: 'Private Dining & Celebrations' },
  { value: 'catering', label: 'Event & Group Orders' },
  { value: 'feedback', label: 'Guest Feedback' },
];

/**
 * Dedicated Contact page (/contact) with verified Zellbury Rooftop address,
 * hours, Google Maps, social channels, and validated inquiry form.
 */
export function ContactPage() {
  const { settings, buildDynamicWhatsAppUrl } = useSiteContent();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<InquirySubject>('general');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FieldErrors<InquiryField>>({});
  const [submittedInquiry, setSubmittedInquiry] =
    useState<CreateContactInquiryInput | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const candidate: CreateContactInquiryInput = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      subject,
      message: message.trim(),
    };

    const validation = validateContactInquiryInput(candidate);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmittedInquiry(validation.data);
  }

  const subjectLabel =
    SUBJECT_OPTIONS.find((opt) => opt.value === submittedInquiry?.subject)
      ?.label ?? 'General Question';

  const whatsappInquiryMessage = submittedInquiry
    ? [
        `Assalam-o-Alaikum Anzaar Restaurant (${subjectLabel}):`,
        `From: ${submittedInquiry.fullName} (${submittedInquiry.phone})`,
        `Message: ${submittedInquiry.message}`,
      ].join('\n')
    : '';

  return (
    <>
      <PageHero
        media={MEDIA_ASSETS.atmosphereHospitalityService}
        eyebrow="CONTACT & LOCATION · DASKA"
        title={
          <>
            Visit &amp; <span className="text-[#D4AF37]">Contact</span> Anzaar
          </>
        }
        description="Located atop Zellbury on College Road, Daska. Reach us directly by phone, WhatsApp, or send your inquiry below."
      />

      <Section tone="secondary" spacing="xl">
        <Container width="wide">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="space-y-6 lg:col-span-5">
              <Surface tone="card" padding="md" className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Restaurant Address
                    </h2>
                    <Text variant="muted">{settings.addressLine}</Text>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                  <Phone
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Phone &amp; WhatsApp
                    </h2>
                    <a
                      href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                      className="font-sans text-sm text-[#D0CCC4] tabular-figures transition-editorial hover:text-[#D4AF37]"
                    >
                      {settings.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#34312A] pt-4">
                  <Clock
                    className="mt-1 h-5 w-5 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h2 className="font-serif text-lg font-medium text-[#FFFFFF]">
                      Opening Hours
                    </h2>
                    <Text variant="muted">{settings.hoursRegular}</Text>
                    <Text variant="muted">{settings.hoursFriday}</Text>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[#34312A] pt-5">
                  <a
                    href={
                      isSafeAssetUrl(settings.googleMapsUrl)
                        ? settings.googleMapsUrl
                        : SITE_CONFIG.contact.googleMapsUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-4 py-2 font-sans text-xs font-semibold text-[#080808] transition-editorial hover:bg-[#F1CC69]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Open in Google Maps</span>
                  </a>

                  <a
                    href={
                      isSafeAssetUrl(settings.instagramUrl)
                        ? settings.instagramUrl
                        : SITE_CONFIG.social.instagram
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[4px] border border-[#34312A] bg-[#101010] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={
                      isSafeAssetUrl(settings.facebookUrl)
                        ? settings.facebookUrl
                        : SITE_CONFIG.social.facebook
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[4px] border border-[#34312A] bg-[#101010] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </Surface>

              <RestaurantImage
                src={MEDIA_ASSETS.exteriorRooftopSignage.src}
                alt={MEDIA_ASSETS.exteriorRooftopSignage.alt}
                aspectRatio={MEDIA_ASSETS.exteriorRooftopSignage.aspectRatio}
                scrim="none"
                caption="Zellbury Rooftop, College Road, Daska 51010"
              />

              <RestaurantImage
                src={MEDIA_ASSETS.interiorGoldVases.src}
                alt={MEDIA_ASSETS.interiorGoldVases.alt}
                aspectRatio={MEDIA_ASSETS.interiorGoldVases.aspectRatio}
                scrim="none"
                caption="Fluted gold accents beneath our main rooftop chandelier dining hall"
              />
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7">
              {submittedInquiry ? (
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
                      <span className="font-sans text-xs font-medium tracking-[0.14em] text-[#D4AF37]">
                        MESSAGE PREPARED · {subjectLabel}
                      </span>
                      <Heading as="h2" size="heading-lg">
                        Ready to Send to Anzaar Desk
                      </Heading>
                      <Text variant="muted">
                        Forward your validated message directly via WhatsApp for
                        the fastest response from our hospitality team.
                      </Text>
                    </div>
                  </div>

                  <div className="rounded-[8px] border border-[#34312A] bg-[#101010] p-5 space-y-2">
                    <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                      {submittedInquiry.fullName} ·{' '}
                      <span className="font-sans text-sm text-[#D4AF37] tabular-figures">
                        {submittedInquiry.phone}
                      </span>
                    </p>
                    <p className="font-sans text-sm leading-relaxed text-[#D0CCC4]">
                      {submittedInquiry.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <a
                      href={buildDynamicWhatsAppUrl(whatsappInquiryMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-3 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:bg-[#F1CC69] whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </a>

                    <Button
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto"
                      onClick={() => setSubmittedInquiry(null)}
                    >
                      Edit Inquiry
                    </Button>
                  </div>
                </Surface>
              ) : (
                <Surface tone="card" padding="lg" className="space-y-6">
                  <div className="space-y-1.5">
                    <Heading as="h2" size="heading-lg">
                      Send an Inquiry
                    </Heading>
                    <Text variant="muted">
                      Have a question about private gatherings, takeaway, or
                      feedback? Reach our team directly below.
                    </Text>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Input
                        label="Full Name"
                        name="fullName"
                        placeholder="Your name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        error={errors.fullName}
                        required
                      />
                      <Input
                        label="Mobile / WhatsApp Number"
                        name="phone"
                        type="tel"
                        placeholder="0300 1234567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        error={errors.phone}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Input
                        label="Email Address (Optional)"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={errors.email}
                      />

                      <div className="flex flex-col gap-2">
                        <label
                          htmlFor="inquiry-subject"
                          className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                        >
                          Inquiry Topic
                        </label>
                        <select
                          id="inquiry-subject"
                          value={subject}
                          onChange={(e) =>
                            setSubject(e.target.value as InquirySubject)
                          }
                          className="min-h-[46px] w-full min-w-0 max-w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-4 py-2.5 font-sans text-[0.9375rem] text-[#FFFFFF] transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
                        >
                          {SUBJECT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <Textarea
                      label="Message"
                      name="message"
                      placeholder="How can our team assist you?"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      error={errors.message}
                      required
                    />

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full sm:w-auto"
                        leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                      >
                        Prepare Inquiry Message
                      </Button>
                    </div>
                  </form>
                </Surface>
              )}
            </Reveal>
          </div>
        </Container>
      </Section>
    </>
  );
}
