/**
 * Client-safe environment configuration boundary.
 * Only VITE_-prefixed public variables are exposed to the browser bundle.
 * Server secrets must never be referenced here.
 */

export interface PublicEnvConfig {
  readonly siteUrl: string;
  readonly supabaseUrl: string | null;
  readonly supabaseAnonKey: string | null;
  readonly isSupabaseConfigured: boolean;
}

function readOptionalEnv(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readValidHttpUrl(value: string | undefined): string | null {
  const trimmed = readOptionalEnv(value);
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    return null;
  }
  return null;
}

export function getPublicEnvConfig(): PublicEnvConfig {
  const siteUrl =
    readValidHttpUrl(import.meta.env.VITE_SITE_URL) ??
    (typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol)
      ? window.location.origin
      : 'https://anzaarrestaurantdaska.com');

  const supabaseUrl = readOptionalEnv(import.meta.env.VITE_SUPABASE_URL);
  const supabaseAnonKey = readOptionalEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

  return {
    siteUrl,
    supabaseUrl,
    supabaseAnonKey,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
  };
}
