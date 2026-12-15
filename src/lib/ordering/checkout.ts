import type { OrderTrayItem } from '@/src/context/OrderTrayContext';
import { buildWhatsAppUrl, SITE_CONFIG } from '@/src/config/site';
import { formatCurrencyPkr } from '@/src/lib/utils';
import {
  type FieldErrors,
  type ValidationResult,
  stripControlChars,
  validateLength,
  validatePakistaniPhone,
  validateRequired,
} from '@/src/lib/validation/primitives';

export interface OrderCheckoutInput {
  readonly customerName: string;
  readonly customerPhone: string;
  readonly deliveryAddress: string;
  readonly deliveryNotes?: string;
}

export type OrderCheckoutField =
  | 'customerName'
  | 'customerPhone'
  | 'deliveryAddress'
  | 'deliveryNotes';

export interface OrderTotals {
  readonly validItems: readonly OrderTrayItem[];
  readonly itemCount: number;
  readonly subtotalPkr: number;
  readonly deliveryChargePkr: number | null;
  readonly finalTotalPkr: number;
}

export function sanitizeValidOrderItems(
  items: readonly OrderTrayItem[]
): readonly OrderTrayItem[] {
  return items.filter(
    (item) =>
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      item.dish.id.trim().length > 0 &&
      item.dish.name.trim().length > 0 &&
      Number.isFinite(item.dish.pricePkr) &&
      item.dish.pricePkr >= 0
  );
}

export function calculateOrderTotals(
  items: readonly OrderTrayItem[],
  configuredDeliveryChargePkr: number | null = SITE_CONFIG.ordering.deliveryChargePkr
): OrderTotals {
  const validItems = sanitizeValidOrderItems(items);
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalPkr = validItems.reduce(
    (sum, item) => sum + Math.round(item.dish.pricePkr) * item.quantity,
    0
  );

  const deliveryChargePkr =
    validItems.length > 0 &&
    configuredDeliveryChargePkr !== null &&
    Number.isFinite(configuredDeliveryChargePkr) &&
    configuredDeliveryChargePkr >= 0
      ? Math.round(configuredDeliveryChargePkr)
      : null;

  const finalTotalPkr = subtotalPkr + (deliveryChargePkr ?? 0);

  return {
    validItems,
    itemCount,
    subtotalPkr,
    deliveryChargePkr,
    finalTotalPkr,
  };
}

export function validateOrderCheckoutInput(
  input: OrderCheckoutInput
): ValidationResult<OrderCheckoutInput, OrderCheckoutField> {
  const errors: FieldErrors<OrderCheckoutField> = {};

  const trimmedName = stripControlChars(input.customerName);
  const trimmedPhone = stripControlChars(input.customerPhone);
  const trimmedAddress = stripControlChars(input.deliveryAddress);
  const trimmedNotes = input.deliveryNotes
    ? stripControlChars(input.deliveryNotes) || undefined
    : undefined;

  const nameError =
    validateRequired(trimmedName, 'Full name') ??
    validateLength(trimmedName, 'Full name', { min: 2, max: 80 });
  if (nameError) errors.customerName = nameError;

  const phoneError = validatePakistaniPhone(trimmedPhone);
  if (phoneError) errors.customerPhone = phoneError;

  const addressReqError = validateRequired(
    trimmedAddress,
    'Complete delivery address'
  );
  if (addressReqError) {
    errors.deliveryAddress = addressReqError;
  } else {
    const addressLenError = validateLength(
      trimmedAddress,
      'Complete delivery address',
      { min: 10, max: 300 }
    );
    if (addressLenError) {
      errors.deliveryAddress = addressLenError;
    } else if (!/[a-zA-Z0-9]{2,}[\s,]+[a-zA-Z0-9]{2,}/.test(trimmedAddress)) {
      errors.deliveryAddress =
        'Please include house/shop number, street, and area or landmark.';
    }
  }

  if (trimmedNotes) {
    const notesError = validateLength(trimmedNotes, 'Delivery notes', {
      max: 300,
    });
    if (notesError) errors.deliveryNotes = notesError;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    data: valid
      ? {
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          deliveryAddress: trimmedAddress,
          deliveryNotes: trimmedNotes,
        }
      : null,
    errors,
  };
}

export function buildOrderWhatsAppMessage(params: {
  readonly orderReference?: string;
  readonly customer: OrderCheckoutInput;
  readonly totals: OrderTotals;
}): string {
  const { orderReference, customer, totals } = params;
  if (totals.validItems.length === 0) {
    return '';
  }

  const itemLines = totals.validItems.map((item, idx) => {
    const unitPrice = formatCurrencyPkr(item.dish.pricePkr);
    const lineTotal = formatCurrencyPkr(item.dish.pricePkr * item.quantity);
    return `${idx + 1}. ${item.dish.name} — Qty: ${item.quantity} × ${unitPrice} = ${lineTotal}`;
  });

  const lines: string[] = [
    'Assalam-o-Alaikum Anzaar Restaurant, I would like to request a delivery order:',
    ...(orderReference ? [`Order Ref: ${orderReference}`] : []),
    '',
    'Customer Details:',
    `Name: ${customer.customerName}`,
    `Phone: ${customer.customerPhone}`,
    `Delivery Address: ${customer.deliveryAddress}`,
    ...(customer.deliveryNotes ? [`Notes: ${customer.deliveryNotes}`] : []),
    '',
    'Ordered Items:',
    ...itemLines,
    '',
    `Subtotal: ${formatCurrencyPkr(totals.subtotalPkr)}`,
    ...(totals.deliveryChargePkr !== null
      ? [`Delivery Charges: ${formatCurrencyPkr(totals.deliveryChargePkr)}`]
      : []),
    `Final Total: ${formatCurrencyPkr(totals.finalTotalPkr)}`,
    '(Prices in PKR, excl. prevailing G.S.T. + 5% service charges)',
  ];

  return lines.join('\n');
}

export function buildValidatedOrderWhatsAppUrl(params: {
  readonly orderReference?: string;
  readonly customer: OrderCheckoutInput;
  readonly items: readonly OrderTrayItem[];
  readonly deliveryChargePkr?: number | null;
  readonly whatsappDigits?: string;
}): string | null {
  const validation = validateOrderCheckoutInput(params.customer);
  const totals = calculateOrderTotals(params.items, params.deliveryChargePkr);
  if (!validation.valid || !validation.data || totals.validItems.length === 0) {
    return null;
  }

  const message = buildOrderWhatsAppMessage({
    orderReference: params.orderReference,
    customer: validation.data,
    totals,
  });

  if (!message) return null;
  const cleanDigits = params.whatsappDigits?.replace(/\D/g, '');
  if (cleanDigits && cleanDigits.length >= 10) {
    return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
  }
  return buildWhatsAppUrl(message);
}

export function createOrderSignature(
  customer: OrderCheckoutInput,
  items: readonly OrderTrayItem[]
): string {
  const validItems = sanitizeValidOrderItems(items)
    .map((item) => `${item.dish.id}:${item.quantity}:${item.dish.pricePkr}`)
    .sort()
    .join('|');

  return [
    customer.customerName.trim().toLowerCase(),
    customer.customerPhone.replace(/\D/g, ''),
    customer.deliveryAddress.trim().toLowerCase(),
    (customer.deliveryNotes ?? '').trim().toLowerCase(),
    validItems,
  ].join('::');
}
