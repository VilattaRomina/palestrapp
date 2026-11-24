import type { Database } from '@pale/shared';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from '../types';

export type AdminClient = SupabaseClient<Database>;

export function createAdminClient(env: Env): AdminClient {
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
