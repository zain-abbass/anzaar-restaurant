export type FieldErrors<TFields extends string = string> = Partial<Record<TFields, string>>;

export interface ValidationResult<TData, TFields extends string = string> {
  readonly valid: boolean;
  readonly data: TData | null;
  readonly errors: FieldErrors<TFields>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAKISTAN_PHONE_PATTERN = /^(?:(?:\+92|0092)[-\s]?|0)?3\d{2}[-\s]?\d{3}[-\s]?\d{4}$/;

export function validateRequired(value: string | null | undefined, label: string): string | null {
  if (!value || value.trim().length === 0) {
    return `${label} is required.`;
  }
  return null;
}

export function validateLength(
  value: string,
  label: string,
  options: { readonly min?: number; readonly max?: number }
): string | null {
  const length = value.trim().length;
  if (options.min !== undefined && length < options.min) {
    return `${label} must be at least ${options.min} characters.`;
  }
  if (options.max !== undefined && length > options.max) {
    return `${label} must not exceed ${options.max} characters.`;
  }
  return null;
}

export function validateEmail(value: string, required = false): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return required ? 'Email address is required.' : null;
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePakistaniPhone(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return 'Phone number is required.';
  }
  if (!PAKISTAN_PHONE_PATTERN.test(trimmed)) {
    return 'Enter a valid Pakistani mobile number (e.g., 0300 1234567 or +92 300 1234567).';
  }
  return null;
}

export function validatePositiveRange(
  value: number,
  label: string,
  min: number,
  max: number
): string | null {
  if (!Number.isFinite(value) || value < min || value > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return null;
}

export function stripControlChars(value: string): string {
  // Remove ASCII control characters while preserving standard spaces/tabs/newlines where intentional.
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
}
