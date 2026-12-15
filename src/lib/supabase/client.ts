import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig, type SupabaseConfig } from './config';
import type { Database } from './types';

export interface SupabaseBoundaryState {
  readonly status: 'ready' | 'not-configured';
  readonly config: SupabaseConfig;
  readonly message: string;
}

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Returns the singleton typed Supabase client when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured; otherwise returns null safely.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  const config = getSupabaseConfig();
  if (!config.isConfigured || !config.url || !config.anonKey) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}

export function getSupabaseBoundaryState(): SupabaseBoundaryState {
  const config = getSupabaseConfig();
  const ready = config.isConfigured && Boolean(getSupabaseClient());
  return {
    status: ready ? 'ready' : 'not-configured',
    config,
    message: ready
      ? 'Connected to configured Supabase project.'
      : 'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured.',
  };
}
