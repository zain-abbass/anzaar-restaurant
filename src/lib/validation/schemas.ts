import type {
  CreateContactInquiryInput,
  CreateReservationInput,
  InquirySubject,
  SeatingPreference,
} from '@/src/types';
import {
  type FieldErrors,
  type ValidationResult,
  stripControlChars,
  validateEmail,
  validateLength,
  validatePakistaniPhone,
  validatePositiveRange,
  validateRequired,
} from './primitives';

const VALID_SEATING_PREFERENCES = new Set<SeatingPreference>([
  'main-dining',
  'private-lounge',
  'family-hall',
  'outdoor-courtyard',
]);

const VALID_INQUIRY_SUBJECTS = new Set<InquirySubject>([
  'general',
  'private-dining',
  'catering',
  'feedback',
]);

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function getLocalTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type ReservationField =
  | 'guestName'
  | 'guestPhone'
  | 'guestEmail'
  | 'partySize'
  | 'reservationDate'
  | 'timeSlot'
  | 'seatingPreference'
  | 'specialRequests';

export function validateReservationInput(
  input: CreateReservationInput
): ValidationResult<CreateReservationInput, ReservationField> {
  const errors: FieldErrors<ReservationField> = {};

  const sanitized: CreateReservationInput = {
    guestName: stripControlChars(input.guestName),
    guestPhone: stripControlChars(input.guestPhone),
    guestEmail: input.guestEmail ? stripControlChars(input.guestEmail) : undefined,
    partySize: input.partySize,
    reservationDate: stripControlChars(input.reservationDate),
    timeSlot: stripControlChars(input.timeSlot),
    seatingPreference: VALID_SEATING_PREFERENCES.has(input.seatingPreference)
      ? input.seatingPreference
      : 'main-dining',
    specialRequests: input.specialRequests
      ? stripControlChars(input.specialRequests)
      : undefined,
  };

  const nameError =
    validateRequired(sanitized.guestName, 'Guest name') ??
    validateLength(sanitized.guestName, 'Guest name', { min: 2, max: 80 });
  if (nameError) errors.guestName = nameError;

  const phoneError = validatePakistaniPhone(sanitized.guestPhone);
  if (phoneError) errors.guestPhone = phoneError;

  if (sanitized.guestEmail !== undefined) {
    const emailError = validateEmail(sanitized.guestEmail, false);
    if (emailError) errors.guestEmail = emailError;
  }

  const partyError = validatePositiveRange(
    sanitized.partySize,
    'Party size',
    1,
    24
  );
  if (partyError) errors.partySize = partyError;

  const dateReqError = validateRequired(
    sanitized.reservationDate,
    'Reservation date'
  );
  if (dateReqError) {
    errors.reservationDate = dateReqError;
  } else if (!ISO_DATE_PATTERN.test(sanitized.reservationDate)) {
    errors.reservationDate = 'Please select a valid reservation date.';
  } else {
    const parsedDate = new Date(`${sanitized.reservationDate}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.reservationDate = 'Please select a valid calendar date.';
    } else if (sanitized.reservationDate < getLocalTodayIsoDate()) {
      errors.reservationDate = 'Reservation date cannot be in the past.';
    }
  }

  const slotError = validateRequired(sanitized.timeSlot, 'Time slot');
  if (slotError) errors.timeSlot = slotError;

  if (sanitized.specialRequests) {
    const reqError = validateLength(
      sanitized.specialRequests,
      'Special requests',
      { max: 400 }
    );
    if (reqError) errors.specialRequests = reqError;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    data: valid ? sanitized : null,
    errors,
  };
}

export type InquiryField = 'fullName' | 'phone' | 'email' | 'subject' | 'message';

export function validateContactInquiryInput(
  input: CreateContactInquiryInput
): ValidationResult<CreateContactInquiryInput, InquiryField> {
  const errors: FieldErrors<InquiryField> = {};

  const sanitized: CreateContactInquiryInput = {
    fullName: stripControlChars(input.fullName),
    phone: stripControlChars(input.phone),
    email: input.email ? stripControlChars(input.email) : undefined,
    subject: VALID_INQUIRY_SUBJECTS.has(input.subject)
      ? input.subject
      : 'general',
    message: stripControlChars(input.message),
  };

  const nameError =
    validateRequired(sanitized.fullName, 'Full name') ??
    validateLength(sanitized.fullName, 'Full name', { min: 2, max: 80 });
  if (nameError) errors.fullName = nameError;

  const phoneError = validatePakistaniPhone(sanitized.phone);
  if (phoneError) errors.phone = phoneError;

  if (sanitized.email !== undefined) {
    const emailError = validateEmail(sanitized.email, false);
    if (emailError) errors.email = emailError;
  }

  const messageError =
    validateRequired(sanitized.message, 'Message') ??
    validateLength(sanitized.message, 'Message', { min: 10, max: 1000 });
  if (messageError) errors.message = messageError;

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    data: valid ? sanitized : null,
    errors,
  };
}
