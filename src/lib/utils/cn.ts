export type ClassValue = string | number | boolean | null | undefined;

/**
 * Joins conditional class names cleanly without extra dependencies.
 */
export function cn(...inputs: readonly ClassValue[]): string {
  return inputs.filter((value): value is string | number => typeof value === 'string' || typeof value === 'number')
    .map((value) => String(value).trim())
    .filter(Boolean)
    .join(' ');
}
