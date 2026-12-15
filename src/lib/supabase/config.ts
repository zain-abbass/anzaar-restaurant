import { getPublicEnvConfig } from '@/src/config/env';

export interface SupabaseConfig {
  readonly url: string | null;
  readonly anonKey: string | null;
  readonly isConfigured: boolean;
}

/**
 * Reads public Supabase connection parameters from environment configuration.
 * Stage 01 keeps this strictly as a configuration boundary without opening a live client.
 */
export function getSupabaseConfig(): SupabaseConfig {
  const env = getPublicEnvConfig();
  return {
    url: env.supabaseUrl,
    anonKey: env.supabaseAnonKey,
    isConfigured: env.isSupabaseConfigured,
  };
}
