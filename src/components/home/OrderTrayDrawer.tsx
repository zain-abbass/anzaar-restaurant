import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { Button, Divider, Input, Text } from '@/src/components/ui';
import { BRAND_IDENTITY } from '@/src/config/brand';
import { getOptimizedMedia } from '@/src/config/media';
import { SITE_CONFIG } from '@/src/config/site';
import { useOrderTray } from '@/src/context/OrderTrayContext';
import { useSiteContent } from '@/src/context/SiteContentContext';
import {
  buildValidatedOrderWhatsAppUrl,
  calculateOrderTotals,
  createOrderSignature,
  type OrderCheckoutField,
  type OrderCheckoutInput,
  validateOrderCheckoutInput,
} from '@/src/lib/ordering/checkout';
import type { FieldErrors } from '@/src/lib/validation/primitives';
import { formatCurrencyPkr } from '@/src/lib/utils';

/**
 * Shared order selection drawer backed by OrderTrayContext.
 * Requires customer name, valid phone number, and complete delivery address before
 * enabling WhatsApp checkout handoff, prevents duplicate submissions, and never
 * claims automatic order confirmation when WhatsApp opens.
 */
export function OrderTrayDrawer() {
  const {
    isOpen,
    items,
    closeTray,
    updateQuantity,
    removeItem,
    clearTray,
  } = useOrderTray();
  const { settings } = useSiteContent();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [errors, setErrors] = useState<FieldErrors<OrderCheckoutField>>({});
  const [hasAttemptedCheckout, setHasAttemptedCheckout] = useState(false);
  const [submittedSignature, setSubmittedSignature] = useState<string | null>(
    null
  );
  const [submittedReference, setSubmittedReference] = useState<string | null>(
    null
  );

  const lastLaunchRef = useRef<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const addressInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeTray();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeTray]);

  const totals = useMemo(
    () => calculateOrderTotals(items, settings.deliveryChargePkr),
    [items, settings.deliveryChargePkr]
  );
  const hasValidItems = totals.validItems.length > 0;

  const checkoutInput: OrderCheckoutInput = useMemo(
    () => ({
      customerName,
      customerPhone,
      deliveryAddress,
      deliveryNotes,
    }),
    [customerName, customerPhone, deliveryAddress, deliveryNotes]
  );

  const validation = useMemo(
    () => validateOrderCheckoutInput(checkoutInput),
    [checkoutInput]
  );

  const currentSignature = useMemo(
    () => createOrderSignature(checkoutInput, totals.validItems),
    [checkoutInput, totals.validItems]
  );

  const isDuplicateLocked =
    submittedSignature !== null && submittedSignature === currentSignature;

  const activeOrderReference = useMemo(() => {
    if (isDuplicateLocked && submittedReference) {
      return submittedReference;
    }
    if (!hasValidItems) return undefined;
    const hash = Math.abs(
      currentSignature.split('').reduce((acc, ch) => {
        return (acc * 31 + ch.charCodeAt(0)) | 0;
      }, 7)
    );
    return `ANZ-${String(hash % 900000 + 100000)}`;
  }, [currentSignature, hasValidItems, isDuplicateLocked, submittedReference]);

  const validatedWhatsAppUrl = useMemo(() => {
    if (!hasValidItems || !validation.valid || isDuplicateLocked) {
      return null;
    }
    return buildValidatedOrderWhatsAppUrl({
      orderReference: activeOrderReference,
      customer: checkoutInput,
      items: totals.validItems,
      deliveryChargePkr: settings.deliveryChargePkr,
      whatsappDigits: settings.whatsappNumber,
    });
  }, [
    activeOrderReference,
    checkoutInput,
    hasValidItems,
    isDuplicateLocked,
    settings.deliveryChargePkr,
    settings.whatsappNumber,
    totals.validItems,
    validation.valid,
  ]);

  useEffect(() => {
    if (!hasAttemptedCheckout) return;
    setErrors(validation.errors);
  }, [hasAttemptedCheckout, validation.errors]);

  useEffect(() => {
    if (!hasValidItems) {
      setSubmittedSignature(null);
      setSubmittedReference(null);
      lastLaunchRef.current = null;
      setHasAttemptedCheckout(false);
      setErrors({});
    }
  }, [hasValidItems]);

  if (!isOpen) {
    return null;
  }

  function focusFirstInvalidField(fieldErrors: FieldErrors<OrderCheckoutField>) {
    if (fieldErrors.customerName) {
      nameInputRef.current?.focus();
    } else if (fieldErrors.customerPhone) {
      phoneInputRef.current?.focus();
    } else if (fieldErrors.deliveryAddress) {
      addressInputRef.current?.focus();
    }
  }

  function handleInvalidCheckoutAttempt() {
    if (!hasValidItems) return;
    setHasAttemptedCheckout(true);
    setErrors(validation.errors);
    focusFirstInvalidField(validation.errors);
  }

  function handleWhatsAppLaunch(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !hasValidItems ||
      !validation.valid ||
      !validatedWhatsAppUrl ||
      isDuplicateLocked ||
      lastLaunchRef.current === currentSignature
    ) {
      event.preventDefault();
      if (!validation.valid) {
        handleInvalidCheckoutAttempt();
      }
      return;
    }

    lastLaunchRef.current = currentSignature;
    setSubmittedSignature(currentSignature);
    setSubmittedReference(activeOrderReference ?? null);
  }

  function handleClearTray() {
    clearTray();
    setSubmittedSignature(null);
    setSubmittedReference(null);
    lastLaunchRef.current = null;
    setHasAttemptedCheckout(false);
    setErrors({});
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-[#080808]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-tray-title"
    >
      <div className="fixed inset-0" onClick={closeTray} aria-hidden="true" />

      <aside className="relative z-10 flex h-dvh w-full max-w-md flex-col overflow-y-auto overscroll-contain border-l border-[#34312A] bg-[#101010] text-[#FFFFFF] shadow-[0_24px_56px_-18px_rgba(0,0,0,0.94)] [@media(min-height:540px)]:overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-[#34312A] px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2
              id="order-tray-title"
              className="font-serif text-xl sm:text-2xl font-medium text-[#FFFFFF]"
            >
              Order Selection Tray
            </h2>
            <Text variant="caption">
              Delivery checkout · WhatsApp order request
            </Text>
          </div>
          <button
            type="button"
            aria-label="Close order tray"
            onClick={closeTray}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#D0CCC4] transition-editorial hover:border-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6 sm:py-6 [@media(min-height:540px)]:min-h-0 [@media(min-height:540px)]:flex-1 [@media(min-height:540px)]:overflow-y-auto">
          {!hasValidItems ? (
            <div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#34312A] bg-[#181818] text-[#D4AF37]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="font-serif text-2xl text-[#FFFFFF]">
                  Your cart is currently empty
                </p>
                <Text variant="muted" className="max-w-xs">
                  Add dishes from our Featured Selections or full Menu page to
                  enter delivery details and send your order request via WhatsApp.
                </Text>
              </div>
              <Link
                to="/menu"
                onClick={closeTray}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/50 bg-[#181818] px-5 py-2 font-sans text-xs font-semibold tracking-[0.04em] text-[#F1CC69] transition-editorial hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808]"
              >
                <span>Browse Full Menu</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-xs font-medium tracking-[0.12em] text-[#D4AF37] uppercase">
                    Selected Items ({totals.itemCount})
                  </span>
                  <button
                    type="button"
                    onClick={handleClearTray}
                    className="font-sans text-xs text-[#A39D93] transition-editorial hover:text-[#E07670] cursor-pointer"
                  >
                    Clear Cart
                  </button>
                </div>

                <ul className="space-y-3">
                  {totals.validItems.map((item) => {
                    const resolvedThumb = getOptimizedMedia(item.dish.imageSrc);
                    const thumbSrc =
                      resolvedThumb?.src ??
                      '/optimized/anzaar-flame-emblem-256.webp';
                    const thumbAlt = item.dish.imageAlt ?? item.dish.name;

                    return (
                      <li
                        key={item.dish.id}
                        className="flex gap-3.5 rounded-[8px] border border-[#34312A] bg-[#181818] p-3.5"
                      >
                        <img
                          src={thumbSrc}
                          srcSet={resolvedThumb?.srcSet}
                          sizes="80px"
                          alt={thumbAlt}
                          width={80}
                          height={72}
                          loading="lazy"
                          decoding="async"
                          className={
                            item.dish.imageSrc
                              ? 'h-18 w-20 shrink-0 rounded-[4px] object-cover'
                              : 'h-18 w-20 shrink-0 rounded-[4px] bg-[#080808] p-2.5 object-contain'
                          }
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-serif text-lg font-medium text-[#FFFFFF] leading-snug">
                                {item.dish.name}
                              </p>
                              <p className="font-sans text-[11px] text-[#A39D93] tabular-figures">
                                {formatCurrencyPkr(item.dish.pricePkr)} each
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${item.dish.name}`}
                              onClick={() => removeItem(item.dish.id)}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-[#A39D93] transition-editorial hover:bg-[#202020] hover:text-[#E07670] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="font-sans text-sm font-semibold text-[#D4AF37] tabular-figures">
                              {formatCurrencyPkr(
                                item.dish.pricePkr * item.quantity
                              )}
                            </span>

                            <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#34312A] bg-[#080808] px-1.5 py-1">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.dish.name}`}
                                onClick={() => updateQuantity(item.dish.id, -1)}
                                className="inline-flex h-6 w-6 items-center justify-center text-[#D0CCC4] hover:text-[#FFFFFF] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span
                                aria-label={`Quantity of ${item.dish.name}`}
                                className="min-w-[1.25rem] text-center font-sans text-xs font-medium text-[#FFFFFF] tabular-figures"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.dish.name}`}
                                onClick={() => updateQuantity(item.dish.id, 1)}
                                className="inline-flex h-6 w-6 items-center justify-center text-[#D0CCC4] hover:text-[#FFFFFF] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <Divider />

              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-medium text-[#FFFFFF]">
                    Customer &amp; Delivery Details
                  </h3>
                  <p className="font-sans text-xs text-[#A39D93]">
                    Required before sending your order to our kitchen on WhatsApp.
                  </p>
                </div>

                {hasAttemptedCheckout && !validation.valid && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[6px] border border-[#E07670]/50 bg-[#181818] px-3.5 py-2.5 text-xs text-[#E07670]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Please complete your full name, valid mobile number, and
                      complete delivery address to proceed.
                    </span>
                  </div>
                )}

                <div className="space-y-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-customer-name"
                      className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                    >
                      Full Name
                      <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="checkout-customer-name"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="e.g. Muhammad Ahmed"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      aria-invalid={Boolean(errors.customerName)}
                      className="min-h-[44px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-sm text-[#FFFFFF] placeholder:text-[#A39D93]/75 transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
                    />
                    {errors.customerName && (
                      <p role="alert" className="font-sans text-xs text-[#E07670]">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-customer-phone"
                      className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                    >
                      Mobile / WhatsApp Number
                      <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      ref={phoneInputRef}
                      id="checkout-customer-phone"
                      name="customerPhone"
                      type="tel"
                      autoComplete="tel"
                      required
                      placeholder="0300 1234567"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      aria-invalid={Boolean(errors.customerPhone)}
                      className="min-h-[44px] w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2 font-sans text-sm text-[#FFFFFF] placeholder:text-[#A39D93]/75 transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]"
                    />
                    {errors.customerPhone && (
                      <p role="alert" className="font-sans text-xs text-[#E07670]">
                        {errors.customerPhone}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-delivery-address"
                      className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
                    >
                      Complete Delivery Address
                      <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <textarea
                      ref={addressInputRef}
                      id="checkout-delivery-address"
                      name="deliveryAddress"
                      autoComplete="street-address"
                      required
                      rows={2}
                      placeholder="House / Shop #, Street, Area / Mohalla, Landmark, Daska"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      aria-invalid={Boolean(errors.deliveryAddress)}
                      className="w-full rounded-[4px] border border-[#34312A] bg-[#080808] px-3.5 py-2.5 font-sans text-sm text-[#FFFFFF] placeholder:text-[#A39D93]/75 transition-editorial hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37] resize-y"
                    />
                    {errors.deliveryAddress && (
                      <p role="alert" className="font-sans text-xs text-[#E07670]">
                        {errors.deliveryAddress}
                      </p>
                    )}
                  </div>

                  <Input
                    label="Delivery Instructions (Optional)"
                    name="deliveryNotes"
                    placeholder="Gate bell, call on arrival, spice preference..."
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    error={errors.deliveryNotes}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#34312A] bg-[#080808] px-5 py-4 sm:px-6 sm:py-5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="font-sans text-xs text-[#D0CCC4]">
                Items Subtotal ({totals.itemCount})
              </span>
              <span className="font-sans text-sm font-medium text-[#FFFFFF] tabular-figures">
                {formatCurrencyPkr(totals.subtotalPkr)}
              </span>
            </div>

            {totals.deliveryChargePkr !== null && (
              <div className="flex items-baseline justify-between">
                <span className="font-sans text-xs text-[#D0CCC4]">
                  Delivery Charges
                </span>
                <span className="font-sans text-sm font-medium text-[#FFFFFF] tabular-figures">
                  {formatCurrencyPkr(totals.deliveryChargePkr)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between border-t border-[#34312A]/80 pt-2">
              <span className="font-sans text-sm font-medium text-[#FFFFFF]">
                Final Total
              </span>
              <span className="font-serif text-2xl font-semibold text-[#D4AF37] tabular-figures">
                {formatCurrencyPkr(totals.finalTotalPkr)}
              </span>
            </div>
          </div>

          <p className="font-sans text-[11px] leading-relaxed text-[#A39D93]">
            {settings.pricingPolicyNote || BRAND_IDENTITY.pricingPolicyNote}{' '}
            {totals.deliveryChargePkr === null
              ? settings.deliveryChargeNote ||
                SITE_CONFIG.ordering.deliveryChargeNote
              : ''}
          </p>

          {isDuplicateLocked && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-[6px] border border-[#D4AF37]/45 bg-[#181818] px-3.5 py-2.5 text-xs text-[#D0CCC4]"
            >
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold text-[#F1CC69]">
                  WhatsApp Opened — Pending Confirmation
                </p>
                <p className="text-[11px] leading-relaxed text-[#D0CCC4]">
                  Your order details ({submittedReference}) were prepared for
                  WhatsApp. Anzaar Restaurant will confirm availability and
                  dispatch with you directly on WhatsApp or phone. Edit items or
                  details to prepare a new request.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {!hasValidItems ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                onClick={(event) => event.preventDefault()}
                className="inline-flex min-h-[46px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[4px] border border-[#34312A] bg-[#181818] px-6 py-3 font-sans text-sm font-semibold text-[#A39D93]/70 opacity-60 transition-editorial"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Selection via WhatsApp</span>
              </button>
            ) : isDuplicateLocked ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                onClick={(event) => event.preventDefault()}
                className="inline-flex min-h-[46px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/35 bg-[#181818] px-6 py-3 font-sans text-sm font-semibold text-[#D0CCC4]/75 opacity-75 transition-editorial"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Already Sent to WhatsApp</span>
              </button>
            ) : validation.valid && validatedWhatsAppUrl ? (
              <a
                href={validatedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppLaunch}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#D4AF37] px-6 py-3 font-sans text-sm font-semibold text-[#080808] shadow-[0_8px_24px_-8px_rgba(212,175,55,0.45)] transition-editorial hover:bg-[#F1CC69]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Order via WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleInvalidCheckoutAttempt}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/50 bg-[#181818] px-6 py-3 font-sans text-sm font-semibold text-[#F1CC69] transition-editorial hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Order via WhatsApp</span>
              </button>
            )}

            {isDuplicateLocked && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={handleClearTray}
              >
                Clear Cart &amp; Start New Order
              </Button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
